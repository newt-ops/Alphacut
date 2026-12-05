import {
  DeliverCutSchema,
  RequestRevisionSchema,
  SubmitReviewSchema,
  UpdateProjectMetaSchema,
  type DeliverCutInput,
  type RequestRevisionInput,
  type SubmitReviewInput,
  type UpdateProjectMetaInput,
} from "@alphacut/types";
import { Router } from "express";
import { z } from "zod";
import { getEnv } from "../config/env.js";
import { COLLECTIONS, type ProjectDoc, type ReviewDoc, type UserDoc } from "../db/collections.js";
import { getCollection } from "../db/mongo.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { AppError } from "../middleware/errorHandler.js";
import { validateBody } from "../middleware/validate.js";
import { recordAnalyticsEvent } from "../services/analytics.js";
import { notifyAdmins, notifyClientByUserId } from "../services/telegram.js";
import { serializeProject, toObjectId } from "../utils/serializers.js";

export const projectsRouter: Router = Router();

projectsRouter.use(requireAuth);

async function findAccessibleProject(
  projectIdRaw: string,
  userId: ProjectDoc["clientId"],
  role: "super_admin" | "client",
): Promise<ProjectDoc> {
  const projectId = toObjectId(projectIdRaw, "projectId");
  const query = role === "super_admin" ? { _id: projectId } : { _id: projectId, clientId: userId };
  const project = await getCollection<ProjectDoc>(COLLECTIONS.projects).findOne(query);
  if (!project) {
    throw new AppError(404, "PROJECT_NOT_FOUND", "Project not found");
  }
  return project;
}

projectsRouter.get("/", async (req, res) => {
  const filter =
    req.auth!.role === "super_admin" ? {} : { clientId: req.auth!.userId };
  const projects = await getCollection<ProjectDoc>(COLLECTIONS.projects)
    .find(filter)
    .sort({ updatedAt: -1 })
    .toArray();
  res.json({ ok: true, data: projects.map(serializeProject) });
});

projectsRouter.get("/:id", async (req, res) => {
  const project = await findAccessibleProject(
    String(req.params.id),
    req.auth!.userId,
    req.auth!.role,
  );
  res.json({
    ok: true,
    data: {
      ...serializeProject(project),
      deliveries: project.deliveries,
      revisions: project.revisions,
      paymentMethodNote: project.paymentMethodNote,
      paidAmount: project.paidAmount,
    },
  });
});

projectsRouter.patch(
  "/:id/assign",
  requireRole(["super_admin"]),
  validateBody(UpdateProjectMetaSchema),
  async (req, res) => {
    const projectId = toObjectId(String(req.params.id), "projectId");
    const input = req.body as UpdateProjectMetaInput;

    const updated = await getCollection<ProjectDoc>(COLLECTIONS.projects).findOneAndUpdate(
      { _id: projectId },
      {
        $set: {
          ...(input.assignedEditor ? { assignedEditor: input.assignedEditor } : {}),
          ...(input.rawFootageUrl ? { rawFootageUrl: input.rawFootageUrl } : {}),
          ...(input.deadline ? { deadline: new Date(input.deadline) } : {}),
          updatedAt: new Date(),
        },
      },
      { returnDocument: "after" },
    );

    if (!updated) {
      throw new AppError(404, "PROJECT_NOT_FOUND", "Project not found");
    }
    res.json({ ok: true, data: serializeProject(updated) });
  },
);

projectsRouter.post(
  "/:id/deliver",
  requireRole(["super_admin"]),
  validateBody(DeliverCutSchema),
  async (req, res) => {
    const projectId = toObjectId(String(req.params.id), "projectId");
    const { deliveryUrl, deliveryNote } = req.body as DeliverCutInput;
    const now = new Date();

    const updated = await getCollection<ProjectDoc>(COLLECTIONS.projects).findOneAndUpdate(
      { _id: projectId, status: { $ne: "paid_closed" } },
      {
        $set: {
          status: "in_review",
          latestDeliveryUrl: deliveryUrl,
          updatedAt: now,
        },
        $push: {
          deliveries: { url: deliveryUrl, note: deliveryNote, deliveredAt: now },
          stageHistory: {
            status: "in_review",
            timestamp: now.toISOString(),
            actorRole: "super_admin",
          },
        },
      },
      { returnDocument: "after" },
    );

    if (!updated) {
      throw new AppError(404, "PROJECT_NOT_FOUND", "Open project not found");
    }

    await recordAnalyticsEvent({
      type: "project_in_review",
      userId: updated.clientId,
      projectId: updated._id,
      metadata: { deliveryUrl },
    });

    const env = getEnv();
    await notifyClientByUserId(
      updated.clientId,
      `🎬 <b>Video Delivered for Review!</b>\nProject: <b>${updated.title}</b>\nRevisions Used: ${updated.revisionCount} of ${updated.revisionsAllowed}`,
      [
        [{ text: "Open Delivery Link", url: deliveryUrl }],
        [
          {
            text: "Approve or Request Revision",
            web_app: { url: `${env.MINIAPP_URL}?project=${updated._id!.toHexString()}` },
          },
        ],
      ],
    );

    res.json({ ok: true, data: serializeProject(updated) });
  },
);

projectsRouter.post(
  "/:id/revisions",
  requireRole(["client"]),
  validateBody(RequestRevisionSchema),
  async (req, res) => {
    const existing = await findAccessibleProject(
      String(req.params.id),
      req.auth!.userId,
      req.auth!.role,
    );

    if (existing.status !== "in_review") {
      throw new AppError(
        400,
        "INVALID_STAGE",
        "Revisions can only be requested while a cut is in review",
      );
    }

    const { notes, referenceImageUrl } = req.body as RequestRevisionInput;
    const now = new Date();
    const nextRevisionCount = existing.revisionCount + 1;
    const outOfScope = nextRevisionCount > existing.revisionsAllowed;

    const updated = await getCollection<ProjectDoc>(COLLECTIONS.projects).findOneAndUpdate(
      { _id: existing._id },
      {
        $set: {
          status: "revision_requested",
          revisionCount: nextRevisionCount,
          outOfScopeRevisionFlagged: existing.outOfScopeRevisionFlagged || outOfScope,
          updatedAt: now,
        },
        $push: {
          revisions: {
            notes,
            referenceImageUrl,
            requestedAt: now,
            outOfScope,
          },
          stageHistory: {
            status: "revision_requested",
            timestamp: now.toISOString(),
            actorRole: "client",
          },
        },
      },
      { returnDocument: "after" },
    );

    await recordAnalyticsEvent({
      type: "revision_requested",
      userId: req.auth!.userId,
      projectId: existing._id,
      metadata: { revisionNumber: nextRevisionCount, outOfScope },
    });

    await notifyAdmins(
      `🔁 <b>Revision Requested</b>${outOfScope ? " ⚠️ <b>OUT OF SCOPE</b>" : ""}\nProject: <b>${
        existing.title
      }</b>\nRevision: ${nextRevisionCount} of ${existing.revisionsAllowed}\nNotes: ${notes}`,
    );

    res.json({ ok: true, data: serializeProject(updated!) });
  },
);

const ApproveBodySchema = z
  .object({
    rating: z.number().int().min(1).max(5).optional(),
    comment: z.string().trim().max(1000).optional(),
  })
  .optional();

projectsRouter.post(
  "/:id/approve",
  requireRole(["client"]),
  validateBody(ApproveBodySchema),
  async (req, res) => {
    const existing = await findAccessibleProject(
      String(req.params.id),
      req.auth!.userId,
      req.auth!.role,
    );

    if (existing.status !== "in_review") {
      throw new AppError(400, "INVALID_STAGE", "Only projects in review can be approved");
    }

    const now = new Date();
    const updated = await getCollection<ProjectDoc>(COLLECTIONS.projects).findOneAndUpdate(
      { _id: existing._id },
      {
        $set: { status: "approved", updatedAt: now },
        $push: {
          stageHistory: {
            status: "approved",
            timestamp: now.toISOString(),
            actorRole: "client",
          },
        },
      },
      { returnDocument: "after" },
    );

    const body = req.body as { rating?: number; comment?: string } | undefined;
    if (body?.rating) {
      await upsertProjectReview(existing._id!, req.auth!.userId, body.rating, body.comment);
    }

    await recordAnalyticsEvent({
      type: "project_approved",
      userId: req.auth!.userId,
      projectId: existing._id,
      metadata: { rating: body?.rating ?? null },
    });

    await notifyAdmins(
      `🎉 <b>Final Cut Approved!</b>\nProject: <b>${existing.title}</b>\nAmount Due: ${existing.price} ${existing.currency}\nSettle payment manually in DM, then mark <b>Paid &amp; Closed</b> in /admin.`,
    );

    res.json({ ok: true, data: serializeProject(updated!) });
  },
);

projectsRouter.post(
  "/:id/review",
  requireRole(["client"]),
  validateBody(SubmitReviewSchema),
  async (req, res) => {
    const existing = await findAccessibleProject(
      String(req.params.id),
      req.auth!.userId,
      req.auth!.role,
    );

    if (existing.status !== "approved" && existing.status !== "paid_closed") {
      throw new AppError(
        400,
        "PROJECT_NOT_APPROVED",
        "You can submit a rating once the final cut is approved",
      );
    }

    const { rating, comment } = req.body as SubmitReviewInput;
    const review = await upsertProjectReview(existing._id!, req.auth!.userId, rating, comment);

    res.json({
      ok: true,
      data: {
        id: review._id!.toHexString(),
        rating: review.rating,
        comment: review.comment,
        featuredOnWebsite: review.featuredOnWebsite,
      },
    });
  },
);

async function upsertProjectReview(
  projectId: NonNullable<ProjectDoc["_id"]>,
  clientId: ProjectDoc["clientId"],
  rating: number,
  comment?: string,
): Promise<ReviewDoc> {
  const client = await getCollection<UserDoc>(COLLECTIONS.users).findOne({ _id: clientId });
  const now = new Date();
  const reviewsCol = getCollection<ReviewDoc>(COLLECTIONS.reviews);

  const result = await reviewsCol.findOneAndUpdate(
    { projectId },
    {
      $set: {
        clientId,
        clientName: client?.name ?? "AlphaCut Client",
        clientBrand: client?.brandName,
        rating,
        comment,
        updatedAt: now,
      },
      $setOnInsert: {
        featuredOnWebsite: false,
        createdAt: now,
      },
    },
    { upsert: true, returnDocument: "after" },
  );

  return result!;
}
