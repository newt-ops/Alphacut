import {
  CreateProposalSchema,
  RejectProposalSchema,
  UpdateProposalSchema,
  type CreateProposalInput,
  type RejectProposalInput,
  type UpdateProposalInput,
} from "@alphacut/types";
import { Router } from "express";
import { getEnv } from "../config/env.js";
import { COLLECTIONS, type ProjectDoc, type ProposalDoc, type UserDoc } from "../db/collections.js";
import { getCollection } from "../db/mongo.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { AppError } from "../middleware/errorHandler.js";
import { validateBody } from "../middleware/validate.js";
import { recordAnalyticsEvent } from "../services/analytics.js";
import { notifyAdmins, notifyClientByUserId } from "../services/telegram.js";
import { serializeProject, serializeProposal, toObjectId } from "../utils/serializers.js";

export const proposalsRouter: Router = Router();

proposalsRouter.use(requireAuth);

proposalsRouter.get("/", async (req, res) => {
  const proposalsCol = getCollection<ProposalDoc>(COLLECTIONS.proposals);
  const filter: Record<string, unknown> = {};

  if (req.auth!.role === "super_admin") {
    if (typeof req.query.status === "string" && req.query.status) {
      filter.status = req.query.status;
    }
    if (typeof req.query.clientId === "string" && req.query.clientId) {
      filter.clientId = toObjectId(req.query.clientId, "clientId");
    }
  } else {
    filter.clientId = req.auth!.userId;
  }

  const proposals = await proposalsCol.find(filter).sort({ sentAt: -1 }).toArray();
  res.json({ ok: true, data: proposals.map(serializeProposal) });
});

proposalsRouter.post(
  "/",
  requireRole(["super_admin"]),
  validateBody(CreateProposalSchema),
  async (req, res) => {
    const input = req.body as CreateProposalInput;
    const clientObjectId = toObjectId(input.clientId, "clientId");

    const client = await getCollection<UserDoc>(COLLECTIONS.users).findOne({ _id: clientObjectId });
    if (!client) {
      throw new AppError(404, "CLIENT_NOT_FOUND", "Target client user not found");
    }

    const now = new Date();
    const doc: ProposalDoc = {
      clientId: clientObjectId,
      title: input.title,
      description: input.description,
      format: input.format,
      style: input.style,
      tier: input.tier,
      price: input.price,
      currency: input.currency,
      revisionsAllowed: input.revisionsAllowed,
      deadline: new Date(input.deadline),
      assignedEditor: input.assignedEditor,
      rawFootageUrl: input.rawFootageUrl,
      status: "sent",
      version: 1,
      sentAt: now,
      createdAt: now,
      updatedAt: now,
    };

    const result = await getCollection<ProposalDoc>(COLLECTIONS.proposals).insertOne(doc);
    const created = { ...doc, _id: result.insertedId };

    await recordAnalyticsEvent({
      type: "proposal_sent",
      userId: clientObjectId,
      proposalId: created._id,
      metadata: { price: created.price, currency: created.currency, tier: created.tier },
    });

    const env = getEnv();
    await notifyClientByUserId(
      clientObjectId,
      `📄 <b>New AlphaCut Proposal</b>\n<b>${created.title}</b>\nPrice: ${created.price} ${created.currency}\nRevisions Included: ${created.revisionsAllowed}`,
      [
        [
          {
            text: "Review Proposal",
            web_app: { url: `${env.MINIAPP_URL}?proposal=${created._id.toHexString()}` },
          },
        ],
      ],
    );

    res.status(201).json({ ok: true, data: serializeProposal(created) });
  },
);

proposalsRouter.patch(
  "/:id",
  requireRole(["super_admin"]),
  validateBody(UpdateProposalSchema),
  async (req, res) => {
    const proposalId = toObjectId(String(req.params.id), "proposalId");
    const input = req.body as UpdateProposalInput;
    const proposalsCol = getCollection<ProposalDoc>(COLLECTIONS.proposals);

    const existing = await proposalsCol.findOne({ _id: proposalId });
    if (!existing) {
      throw new AppError(404, "PROPOSAL_NOT_FOUND", "Proposal not found");
    }
    if (existing.status === "accepted") {
      throw new AppError(400, "PROPOSAL_ALREADY_ACCEPTED", "Cannot edit an accepted proposal");
    }

    const { deadline, ...rest } = input;
    const now = new Date();
    const updated = await proposalsCol.findOneAndUpdate(
      { _id: proposalId },
      {
        $set: {
          ...rest,
          ...(deadline ? { deadline: new Date(deadline) } : {}),
          status: "sent",
          sentAt: now,
          updatedAt: now,
        },
        $unset: { rejectionReason: "", respondedAt: "" },
        $inc: { version: 1 },
      },
      { returnDocument: "after" },
    );

    await recordAnalyticsEvent({
      type: "proposal_resent",
      userId: existing.clientId,
      proposalId,
      metadata: { version: updated!.version },
    });

    const env = getEnv();
    await notifyClientByUserId(
      existing.clientId,
      `📄 <b>Updated Proposal (v${updated!.version})</b>\n<b>${updated!.title}</b>\nPrice: ${updated!.price} ${updated!.currency}`,
      [
        [
          {
            text: "Review Updated Proposal",
            web_app: { url: `${env.MINIAPP_URL}?proposal=${proposalId.toHexString()}` },
          },
        ],
      ],
    );

    res.json({ ok: true, data: serializeProposal(updated!) });
  },
);

proposalsRouter.post("/:id/close", requireRole(["super_admin"]), async (req, res) => {
  const proposalId = toObjectId(String(req.params.id), "proposalId");
  const updated = await getCollection<ProposalDoc>(COLLECTIONS.proposals).findOneAndUpdate(
    { _id: proposalId, status: { $ne: "accepted" } },
    { $set: { status: "closed", updatedAt: new Date() } },
    { returnDocument: "after" },
  );

  if (!updated) {
    throw new AppError(404, "PROPOSAL_NOT_FOUND", "Proposal not found or already accepted");
  }
  res.json({ ok: true, data: serializeProposal(updated) });
});

proposalsRouter.post("/:id/accept", requireRole(["client"]), async (req, res) => {
  const proposalId = toObjectId(String(req.params.id), "proposalId");
  const proposalsCol = getCollection<ProposalDoc>(COLLECTIONS.proposals);
  const now = new Date();

  const proposal = await proposalsCol.findOneAndUpdate(
    { _id: proposalId, clientId: req.auth!.userId, status: "sent" },
    { $set: { status: "accepted", respondedAt: now, updatedAt: now } },
    { returnDocument: "after" },
  );

  if (!proposal) {
    throw new AppError(404, "PROPOSAL_NOT_ACTIONABLE", "Pending proposal not found");
  }

  const projectDoc: ProjectDoc = {
    proposalId: proposal._id!,
    clientId: proposal.clientId,
    title: proposal.title,
    format: proposal.format,
    style: proposal.style,
    tier: proposal.tier,
    assignedEditor: proposal.assignedEditor,
    status: "in_progress",
    paymentStatus: "unpaid",
    price: proposal.price,
    paidAmount: 0,
    currency: proposal.currency,
    deadline: proposal.deadline,
    revisionsAllowed: proposal.revisionsAllowed,
    revisionCount: 0,
    outOfScopeRevisionFlagged: false,
    rawFootageUrl: proposal.rawFootageUrl,
    deliveries: [],
    revisions: [],
    stageHistory: [
      { status: "in_progress", timestamp: now.toISOString(), actorRole: "client" },
    ],
    createdAt: now,
    updatedAt: now,
  };

  const insertedProject = await getCollection<ProjectDoc>(COLLECTIONS.projects).insertOne(
    projectDoc,
  );
  const createdProject = { ...projectDoc, _id: insertedProject.insertedId };

  await recordAnalyticsEvent({
    type: "proposal_accepted",
    userId: req.auth!.userId,
    proposalId: proposal._id,
    projectId: createdProject._id,
    metadata: { price: proposal.price, currency: proposal.currency },
  });

  await notifyAdmins(
    `✅ <b>Proposal Accepted!</b>\nProject: <b>${proposal.title}</b>\nEditor: ${proposal.assignedEditor}\nPrice: ${proposal.price} ${proposal.currency}\nEditing is now <code>in_progress</code>.`,
  );

  res.json({
    ok: true,
    data: {
      proposal: serializeProposal(proposal),
      project: serializeProject(createdProject),
    },
  });
});

proposalsRouter.post(
  "/:id/reject",
  requireRole(["client"]),
  validateBody(RejectProposalSchema),
  async (req, res) => {
    const proposalId = toObjectId(String(req.params.id), "proposalId");
    const { reason } = req.body as RejectProposalInput;
    const now = new Date();

    const proposal = await getCollection<ProposalDoc>(COLLECTIONS.proposals).findOneAndUpdate(
      { _id: proposalId, clientId: req.auth!.userId, status: "sent" },
      {
        $set: {
          status: "rejected",
          ...(reason ? { rejectionReason: reason } : {}),
          respondedAt: now,
          updatedAt: now,
        },
      },
      { returnDocument: "after" },
    );

    if (!proposal) {
      throw new AppError(404, "PROPOSAL_NOT_ACTIONABLE", "Pending proposal not found");
    }

    await recordAnalyticsEvent({
      type: "proposal_rejected",
      userId: req.auth!.userId,
      proposalId: proposal._id,
      metadata: { reason: reason ?? null },
    });

    await notifyAdmins(
      `❌ <b>Proposal Rejected</b>\nProject: <b>${proposal.title}</b>\nReason: ${
        reason || "No reason specified"
      }\nYou can edit & resend or close it in /admin.`,
    );

    res.json({ ok: true, data: serializeProposal(proposal) });
  },
);
