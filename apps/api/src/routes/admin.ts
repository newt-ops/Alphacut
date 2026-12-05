import {
  CreateExpenseSchema,
  CreatePortfolioItemSchema,
  ToggleFeaturedReviewSchema,
  UpdatePortfolioItemSchema,
  UpdatePricingTierSchema,
  UpdateProjectPaymentSchema,
  type CreateExpenseInput,
  type CreatePortfolioItemInput,
  type ToggleFeaturedReviewInput,
  type UpdatePortfolioItemInput,
  type UpdatePricingTierInput,
  type UpdateProjectPaymentInput,
} from "@alphacut/types";
import { Router } from "express";
import {
  COLLECTIONS,
  type AnalyticsEventDoc,
  type ExpenseDoc,
  type PortfolioItemDoc,
  type PricingTierDoc,
  type ProjectDoc,
  type ReviewDoc,
  type UserDoc,
} from "../db/collections.js";
import { getCollection } from "../db/mongo.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { AppError } from "../middleware/errorHandler.js";
import { validateBody } from "../middleware/validate.js";
import { computeAnalyticsOverview, recordAnalyticsEvent } from "../services/analytics.js";
import { createCloudinaryUploadSignature } from "../services/cloudinary.js";
import { notifyClientByUserId } from "../services/telegram.js";
import {
  serializePortfolioItem,
  serializePricingTier,
  serializeProject,
  serializeUser,
  toObjectId,
} from "../utils/serializers.js";

export const adminRouter: Router = Router();

adminRouter.use(requireAuth, requireRole(["super_admin"]));

adminRouter.get("/clients", async (_req, res) => {
  const [clients, projects] = await Promise.all([
    getCollection<UserDoc>(COLLECTIONS.users)
      .find({ role: "client" })
      .sort({ createdAt: -1 })
      .toArray(),
    getCollection<ProjectDoc>(COLLECTIONS.projects).find({}).toArray(),
  ]);

  const data = clients.map((client) => {
    const owned = projects.filter((p) => p.clientId.equals(client._id!));
    const lifetimeSpendUsd = owned
      .filter((p) => p.currency === "USD")
      .reduce((sum, p) => sum + p.paidAmount, 0);

    return {
      ...serializeUser(client),
      projectCount: owned.length,
      lifetimeSpendUsd: Number(lifetimeSpendUsd.toFixed(2)),
    };
  });

  res.json({ ok: true, data });
});

adminRouter.get("/analytics", async (_req, res) => {
  const [overview, recentEvents] = await Promise.all([
    computeAnalyticsOverview(),
    getCollection<AnalyticsEventDoc>(COLLECTIONS.analyticsEvents)
      .find({})
      .sort({ createdAt: -1 })
      .limit(30)
      .toArray(),
  ]);

  res.json({
    ok: true,
    data: {
      overview,
      recentEvents: recentEvents.map((e) => ({
        id: e._id!.toHexString(),
        type: e.type,
        userId: e.userId?.toHexString(),
        proposalId: e.proposalId?.toHexString(),
        projectId: e.projectId?.toHexString(),
        metadata: e.metadata,
        createdAt: e.createdAt.toISOString(),
      })),
    },
  });
});

adminRouter.patch(
  "/projects/:id/payment",
  validateBody(UpdateProjectPaymentSchema),
  async (req, res) => {
    const projectId = toObjectId(String(req.params.id), "projectId");
    const input = req.body as UpdateProjectPaymentInput;
    const projectsCol = getCollection<ProjectDoc>(COLLECTIONS.projects);

    const existing = await projectsCol.findOne({ _id: projectId });
    if (!existing) {
      throw new AppError(404, "PROJECT_NOT_FOUND", "Project not found");
    }

    const now = new Date();
    const shouldClose = Boolean(input.closeProject) && input.paymentStatus === "paid";
    const resolvedPaidAmount =
      input.paidAmount ?? (input.paymentStatus === "paid" ? existing.price : existing.paidAmount);

    const updateDoc: Record<string, unknown> = {
      $set: {
        paymentStatus: input.paymentStatus,
        paidAmount: resolvedPaidAmount,
        ...(input.paymentMethodNote !== undefined
          ? { paymentMethodNote: input.paymentMethodNote }
          : {}),
        ...(shouldClose ? { status: "paid_closed" } : {}),
        updatedAt: now,
      },
      ...(shouldClose
        ? {
            $push: {
              stageHistory: {
                status: "paid_closed",
                timestamp: now.toISOString(),
                actorRole: "super_admin",
              },
            },
          }
        : {}),
    };

    const updated = await projectsCol.findOneAndUpdate({ _id: projectId }, updateDoc, {
      returnDocument: "after",
    });

    if (shouldClose) {
      await recordAnalyticsEvent({
        type: "project_paid_closed",
        userId: existing.clientId,
        projectId,
        metadata: { paidAmount: resolvedPaidAmount, currency: existing.currency },
      });

      await notifyClientByUserId(
        existing.clientId,
        `✅ <b>Payment Confirmed &amp; Project Closed</b>\nProject: <b>${existing.title}</b>\nThank you for working with AlphaCut!`,
      );
    }

    res.json({ ok: true, data: serializeProject(updated!) });
  },
);

adminRouter.get("/ledger", async (_req, res) => {
  const [projects, expenses] = await Promise.all([
    getCollection<ProjectDoc>(COLLECTIONS.projects).find({}).sort({ updatedAt: -1 }).toArray(),
    getCollection<ExpenseDoc>(COLLECTIONS.expenses).find({}).sort({ incurredAt: -1 }).toArray(),
  ]);

  res.json({
    ok: true,
    data: {
      invoices: projects.map((p) => ({
        projectId: p._id!.toHexString(),
        title: p.title,
        price: p.price,
        paidAmount: p.paidAmount,
        currency: p.currency,
        paymentStatus: p.paymentStatus,
        paymentMethodNote: p.paymentMethodNote,
        status: p.status,
        updatedAt: p.updatedAt.toISOString(),
      })),
      expenses: expenses.map((e) => ({
        id: e._id!.toHexString(),
        title: e.title,
        amount: e.amount,
        currency: e.currency,
        category: e.category,
        incurredAt: e.incurredAt.toISOString(),
        notes: e.notes,
      })),
    },
  });
});

adminRouter.post("/expenses", validateBody(CreateExpenseSchema), async (req, res) => {
  const input = req.body as CreateExpenseInput;
  const doc: ExpenseDoc = {
    title: input.title,
    amount: input.amount,
    currency: input.currency,
    category: input.category,
    incurredAt: new Date(input.incurredAt),
    notes: input.notes,
    createdAt: new Date(),
  };

  const result = await getCollection<ExpenseDoc>(COLLECTIONS.expenses).insertOne(doc);
  res.status(201).json({
    ok: true,
    data: {
      id: result.insertedId.toHexString(),
      ...input,
    },
  });
});

adminRouter.get("/reviews", async (_req, res) => {
  const reviews = await getCollection<ReviewDoc>(COLLECTIONS.reviews)
    .find({})
    .sort({ createdAt: -1 })
    .toArray();
  res.json({
    ok: true,
    data: reviews.map((r) => ({
      id: r._id!.toHexString(),
      projectId: r.projectId.toHexString(),
      clientName: r.clientName,
      clientBrand: r.clientBrand,
      rating: r.rating,
      comment: r.comment,
      featuredOnWebsite: r.featuredOnWebsite,
      createdAt: r.createdAt.toISOString(),
    })),
  });
});

adminRouter.patch(
  "/reviews/:id",
  validateBody(ToggleFeaturedReviewSchema),
  async (req, res) => {
    const reviewId = toObjectId(String(req.params.id), "reviewId");
    const { featuredOnWebsite } = req.body as ToggleFeaturedReviewInput;
    const updated = await getCollection<ReviewDoc>(COLLECTIONS.reviews).findOneAndUpdate(
      { _id: reviewId },
      { $set: { featuredOnWebsite, updatedAt: new Date() } },
      { returnDocument: "after" },
    );

    if (!updated) {
      throw new AppError(404, "REVIEW_NOT_FOUND", "Review not found");
    }

    res.json({
      ok: true,
      data: {
        id: updated._id!.toHexString(),
        featuredOnWebsite: updated.featuredOnWebsite,
      },
    });
  },
);

adminRouter.post("/portfolio", validateBody(CreatePortfolioItemSchema), async (req, res) => {
  const input = req.body as CreatePortfolioItemInput;
  const doc: PortfolioItemDoc = { ...input, createdAt: new Date() };
  const result = await getCollection<PortfolioItemDoc>(COLLECTIONS.portfolioItems).insertOne(doc);
  res.status(201).json({
    ok: true,
    data: serializePortfolioItem({ ...doc, _id: result.insertedId }),
  });
});

adminRouter.patch("/portfolio/:id", validateBody(UpdatePortfolioItemSchema), async (req, res) => {
  const itemId = toObjectId(String(req.params.id), "portfolioItemId");
  const input = req.body as UpdatePortfolioItemInput;
  const updated = await getCollection<PortfolioItemDoc>(
    COLLECTIONS.portfolioItems,
  ).findOneAndUpdate({ _id: itemId }, { $set: input }, { returnDocument: "after" });

  if (!updated) {
    throw new AppError(404, "PORTFOLIO_ITEM_NOT_FOUND", "Portfolio item not found");
  }
  res.json({ ok: true, data: serializePortfolioItem(updated) });
});

adminRouter.delete("/portfolio/:id", async (req, res) => {
  const itemId = toObjectId(String(req.params.id), "portfolioItemId");
  const result = await getCollection<PortfolioItemDoc>(COLLECTIONS.portfolioItems).deleteOne({
    _id: itemId,
  });
  if (result.deletedCount === 0) {
    throw new AppError(404, "PORTFOLIO_ITEM_NOT_FOUND", "Portfolio item not found");
  }
  res.json({ ok: true, data: { deleted: true } });
});

adminRouter.patch("/pricing/:id", validateBody(UpdatePricingTierSchema), async (req, res) => {
  const tierId = toObjectId(String(req.params.id), "pricingTierId");
  const input = req.body as UpdatePricingTierInput;
  const updated = await getCollection<PricingTierDoc>(COLLECTIONS.pricingTiers).findOneAndUpdate(
    { _id: tierId },
    { $set: { ...input, updatedAt: new Date() } },
    { returnDocument: "after" },
  );

  if (!updated) {
    throw new AppError(404, "PRICING_TIER_NOT_FOUND", "Pricing tier not found");
  }
  res.json({ ok: true, data: serializePricingTier(updated) });
});

adminRouter.post("/cloudinary-signature", (_req, res) => {
  const signed = createCloudinaryUploadSignature("alphacut/portfolio", "auto");
  res.json({ ok: true, data: signed });
});
