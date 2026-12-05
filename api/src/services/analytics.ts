import type { AnalyticsEventType, AnalyticsOverview } from "@alphacut/types";
import type { ObjectId } from "mongodb";
import {
  COLLECTIONS,
  type AnalyticsEventDoc,
  type ExpenseDoc,
  type ProjectDoc,
  type ProposalDoc,
  type UserDoc,
} from "../db/collections.js";
import { getCollection } from "../db/mongo.js";

export async function recordAnalyticsEvent(params: {
  type: AnalyticsEventType;
  userId?: ObjectId;
  proposalId?: ObjectId;
  projectId?: ObjectId;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  const col = getCollection<AnalyticsEventDoc>(COLLECTIONS.analyticsEvents);
  await col.insertOne({
    type: params.type,
    userId: params.userId,
    proposalId: params.proposalId,
    projectId: params.projectId,
    metadata: params.metadata,
    createdAt: new Date(),
  });
}

export async function computeAnalyticsOverview(): Promise<AnalyticsOverview> {
  const usersCol = getCollection<UserDoc>(COLLECTIONS.users);
  const proposalsCol = getCollection<ProposalDoc>(COLLECTIONS.proposals);
  const projectsCol = getCollection<ProjectDoc>(COLLECTIONS.projects);
  const expensesCol = getCollection<ExpenseDoc>(COLLECTIONS.expenses);

  const [users, proposals, projects, expenses] = await Promise.all([
    usersCol.find({ role: "client" }).toArray(),
    proposalsCol.find({}).toArray(),
    projectsCol.find({}).toArray(),
    expensesCol.find({}).toArray(),
  ]);

  const telegramLinkedUsers = users.filter((u) => typeof u.telegramId === "number").length;
  const proposalsAccepted = proposals.filter((p) => p.status === "accepted").length;
  const proposalsRejected = proposals.filter((p) => p.status === "rejected").length;
  const projectsApproved = projects.filter(
    (p) => p.status === "approved" || p.status === "paid_closed",
  ).length;
  const projectsPaidClosed = projects.filter((p) => p.status === "paid_closed").length;

  const responseHoursList = proposals
    .filter((p) => p.respondedAt)
    .map((p) => (p.respondedAt!.getTime() - p.sentAt.getTime()) / 3_600_000)
    .filter((h) => h >= 0);

  const avgProposalResponseHours =
    responseHoursList.length > 0
      ? Number(
          (responseHoursList.reduce((sum, h) => sum + h, 0) / responseHoursList.length).toFixed(1),
        )
      : 0;

  const turnaroundHoursList = projects
    .map((proj) => {
      const firstDelivery = proj.deliveries[0];
      if (!firstDelivery) return null;
      return (firstDelivery.deliveredAt.getTime() - proj.createdAt.getTime()) / 3_600_000;
    })
    .filter((h): h is number => h !== null && h >= 0);

  const avgEditTurnaroundHours =
    turnaroundHoursList.length > 0
      ? Number(
          (
            turnaroundHoursList.reduce((sum, h) => sum + h, 0) / turnaroundHoursList.length
          ).toFixed(1),
        )
      : 0;

  const projectsWithRevisions = projects.filter((p) => p.revisionCount > 0).length;
  const revisionRatePercent =
    projects.length > 0
      ? Number(((projectsWithRevisions / projects.length) * 100).toFixed(1))
      : 0;

  const isCompleted = (p: ProjectDoc) => p.status === "approved" || p.status === "paid_closed";
  const aymenActive = projects.filter((p) => p.assignedEditor === "aymen" && !isCompleted(p)).length;
  const aymenCompleted = projects.filter(
    (p) => p.assignedEditor === "aymen" && isCompleted(p),
  ).length;
  const amirActive = projects.filter((p) => p.assignedEditor === "amir" && !isCompleted(p)).length;
  const amirCompleted = projects.filter(
    (p) => p.assignedEditor === "amir" && isCompleted(p),
  ).length;
  const sharedActive = projects.filter(
    (p) => p.assignedEditor === "shared" && !isCompleted(p),
  ).length;

  const grossRevenueUsd = projects
    .filter((p) => p.currency === "USD")
    .reduce((sum, p) => sum + (p.paidAmount || (p.paymentStatus === "paid" ? p.price : 0)), 0);

  const totalExpensesUsd = expenses
    .filter((e) => e.currency === "USD")
    .reduce((sum, e) => sum + e.amount, 0);

  return {
    funnel: {
      registeredUsers: users.length,
      telegramLinkedUsers,
      proposalsSent: proposals.length,
      proposalsAccepted,
      proposalsRejected,
      projectsApproved,
      projectsPaidClosed,
    },
    editorWorkload: {
      aymenActive,
      aymenCompleted,
      amirActive,
      amirCompleted,
      sharedActive,
    },
    avgProposalResponseHours,
    avgEditTurnaroundHours,
    revisionRatePercent,
    grossRevenueUsd: Number(grossRevenueUsd.toFixed(2)),
    totalExpensesUsd: Number(totalExpensesUsd.toFixed(2)),
    netProfitUsd: Number((grossRevenueUsd - totalExpensesUsd).toFixed(2)),
  };
}
