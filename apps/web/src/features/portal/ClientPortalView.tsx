"use client";

import {
  EDITING_STYLE_LABELS,
  VIDEO_FORMAT_LABELS,
  type ProjectRecord,
  type ProposalRecord,
  type UserPublic,
} from "@alphacut/types";
import {
  AppIcon,
  Badge,
  Button,
  Card,
  CheckmarkCircle02Icon,
  EmptyState,
  Input,
  Link01Icon,
  Modal,
  SectionHeader,
  Skeleton,
  SketchButton,
  StarIcon,
  TelegramIcon,
  Textarea,
  Upload01Icon,
  UserIcon,
  toast,
} from "@alphacut/ui";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ApiClientError, apiRequest } from "@/lib/api";
import { AUTH_USER_QUERY_KEY, useCurrentUser } from "@/lib/auth";
import { uploadImageToCloudinary } from "@/lib/cloudinary";
import { getTelegramDmUrl } from "@/lib/env";

export function ClientPortalView() {
  const queryClient = useQueryClient();
  const { data: user, isLoading: userLoading } = useCurrentUser();

  const proposalsQuery = useQuery({
    queryKey: ["portal", "proposals"],
    queryFn: () => apiRequest<ProposalRecord[]>("/api/proposals"),
    enabled: Boolean(user),
  });

  const projectsQuery = useQuery({
    queryKey: ["portal", "projects"],
    queryFn: () => apiRequest<ProjectRecord[]>("/api/projects"),
    enabled: Boolean(user),
  });

  // Modals
  const [rejectTarget, setRejectTarget] = useState<ProposalRecord | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [revisionTarget, setRevisionTarget] = useState<ProjectRecord | null>(null);
  const [revisionNotes, setRevisionNotes] = useState("");
  const [revisionRefUrl, setRevisionRefUrl] = useState("");
  const [approveTarget, setApproveTarget] = useState<ProjectRecord | null>(null);
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  // Profile editor state
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileName, setProfileName] = useState("");
  const [profileBrand, setProfileBrand] = useState("");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [busyAction, setBusyAction] = useState(false);

  const refreshPortal = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["portal", "proposals"] }),
      queryClient.invalidateQueries({ queryKey: ["portal", "projects"] }),
      queryClient.invalidateQueries({ queryKey: AUTH_USER_QUERY_KEY }),
    ]);
  };

  if (userLoading) {
    return (
      <>
        <SiteHeader />
        <main className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
          <Skeleton className="h-28 rounded-[18px]" />
          <Skeleton className="h-64 rounded-[18px]" />
        </main>
      </>
    );
  }

  if (!user) {
    return (
      <>
        <SiteHeader />
        <main className="mx-auto max-w-xl px-4 py-16">
          <Card variant="bento" padding="lg" className="space-y-4 text-center">
            <h1 className="font-doodle text-[28px]">Client Portal</h1>
            <p className="text-[14px] text-[var(--ac-ink-muted)]">
              Sign in to view your proposals, active video edits, delivery links, and profile.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <Link href="/login">
                <SketchButton variant="alpha-bronze">Sign In</SketchButton>
              </Link>
              <Link href="/register">
                <SketchButton variant="alpha-cream">Register</SketchButton>
              </Link>
            </div>
          </Card>
        </main>
      </>
    );
  }

  const handleAcceptProposal = async (proposalId: string) => {
    setBusyAction(true);
    try {
      await apiRequest(`/api/proposals/${proposalId}/accept`, { method: "POST" });
      toast.success("Proposal accepted!", "Your project is now In Progress.");
      await refreshPortal();
    } catch (err) {
      toast.error(
        "Could not accept proposal",
        err instanceof ApiClientError ? err.message : "Try again.",
      );
    } finally {
      setBusyAction(false);
    }
  };

  const handleRejectProposal = async (e: FormEvent) => {
    e.preventDefault();
    if (!rejectTarget) return;
    setBusyAction(true);
    try {
      await apiRequest(`/api/proposals/${rejectTarget.id}/reject`, {
        method: "POST",
        body: JSON.stringify(rejectReason.trim() ? { reason: rejectReason.trim() } : {}),
      });
      toast.info("Proposal declined", "Aymen & Amir have been notified.");
      setRejectTarget(null);
      setRejectReason("");
      await refreshPortal();
    } catch (err) {
      toast.error(
        "Could not decline proposal",
        err instanceof ApiClientError ? err.message : "Try again.",
      );
    } finally {
      setBusyAction(false);
    }
  };

  const handleRequestRevision = async (e: FormEvent) => {
    e.preventDefault();
    if (!revisionTarget) return;
    setBusyAction(true);
    try {
      await apiRequest(`/api/projects/${revisionTarget.id}/revisions`, {
        method: "POST",
        body: JSON.stringify({
          notes: revisionNotes.trim(),
          ...(revisionRefUrl ? { referenceImageUrl: revisionRefUrl } : {}),
        }),
      });
      toast.success("Revision submitted", "Your editor has been alerted on Telegram.");
      setRevisionTarget(null);
      setRevisionNotes("");
      setRevisionRefUrl("");
      await refreshPortal();
    } catch (err) {
      toast.error(
        "Revision request failed",
        err instanceof ApiClientError ? err.message : "Try again.",
      );
    } finally {
      setBusyAction(false);
    }
  };

  const handleApproveProject = async (e: FormEvent) => {
    e.preventDefault();
    if (!approveTarget) return;
    setBusyAction(true);
    try {
      await apiRequest(`/api/projects/${approveTarget.id}/approve`, {
        method: "POST",
        body: JSON.stringify({
          rating,
          ...(reviewComment.trim() ? { comment: reviewComment.trim() } : {}),
        }),
      });
      toast.success("Final cut approved!", "Thank you for your feedback.");
      setApproveTarget(null);
      setReviewComment("");
      setRating(5);
      await refreshPortal();
    } catch (err) {
      toast.error(
        "Approval failed",
        err instanceof ApiClientError ? err.message : "Try again.",
      );
    } finally {
      setBusyAction(false);
    }
  };

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const avatarUrl = await uploadImageToCloudinary(
        file,
        "/api/users/me/upload-signature",
        "avatar",
      );
      const updated = await apiRequest<{ user: UserPublic }>("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify({ avatarUrl }),
      });
      queryClient.setQueryData(AUTH_USER_QUERY_KEY, updated.user);
      toast.success("Avatar updated", "Saved via Cloudinary.");
    } catch {
      toast.error("Upload failed", "Check that your file is a valid image.");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleReferenceUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadImageToCloudinary(
        file,
        "/api/users/me/upload-signature",
        "reference",
      );
      setRevisionRefUrl(url);
      toast.success("Reference image attached");
    } catch {
      toast.error("Upload failed", "Could not upload reference image.");
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setBusyAction(true);
    try {
      const res = await apiRequest<{ user: UserPublic }>("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify({
          ...(profileName.trim() ? { name: profileName.trim() } : {}),
          brandName: profileBrand.trim(),
        }),
      });
      queryClient.setQueryData(AUTH_USER_QUERY_KEY, res.user);
      toast.success("Profile saved");
      setProfileOpen(false);
    } catch (err) {
      toast.error("Save failed", err instanceof ApiClientError ? err.message : "Try again.");
    } finally {
      setBusyAction(false);
    }
  };

  const proposals = proposalsQuery.data ?? [];
  const projects = projectsQuery.data ?? [];

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6">
        {/* Persistent Telegram Reminder Banner */}
        {!user.telegramLinked && (
          <Card variant="bento" className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border-2 border-[var(--ac-border)] bg-[var(--ac-sky)] text-[var(--ac-sky-ink)]">
                <AppIcon icon={TelegramIcon} size={20} />
              </span>
              <div>
                <p className="text-[15px] font-extrabold">Connect your Telegram Bot</p>
                <p className="text-[13px] text-[var(--ac-ink-muted)]">
                  Link @alpha_cut_bot so you receive proposal alerts and can approve cuts right inside
                  Telegram.
                </p>
              </div>
            </div>
            <Link href="/link-telegram">
              <Button variant="sky" size="sm">
                Connect Now
              </Button>
            </Link>
          </Card>
        )}

        {/* Top Header & Profile Summary */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            {user.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="h-14 w-14 rounded-full border-2 border-[var(--ac-border)] object-cover"
              />
            ) : (
              <span className="inline-flex h-14 w-14 items-center justify-center rounded-full border-2 border-[var(--ac-border)] bg-[var(--ac-surface-muted)]">
                <AppIcon icon={UserIcon} size={24} />
              </span>
            )}
            <div>
              <h1 className="font-doodle text-[28px] leading-none">{user.name}</h1>
              <p className="mt-1 text-[13px] text-[var(--ac-ink-muted)]">
                {user.brandName ? `${user.brandName} • ` : ""}
                {user.email}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setProfileName(user.name);
                setProfileBrand(user.brandName ?? "");
                setProfileOpen(true);
              }}
            >
              Edit Profile &amp; Avatar
            </Button>
            <a href={getTelegramDmUrl()} target="_blank" rel="noopener noreferrer">
              <Button variant="sky" size="sm">
                <AppIcon icon={TelegramIcon} size={15} />
                Discuss New Edit in DM
              </Button>
            </a>
          </div>
        </div>

        {/* Proposals Section */}
        <section className="space-y-4">
          <SectionHeader
            eyebrow="Deals"
            title="Proposals"
            numeral="01"
            subtitle="Proposals appear here after discussing scope with Aymen & Amir in DM."
          />

          {proposalsQuery.isLoading ? (
            <Skeleton className="h-40 rounded-[18px]" />
          ) : proposals.length === 0 ? (
            <EmptyState
              title="No proposals yet"
              description="Message @Alphacut_co in Telegram DM to agree on your video style, price, and deadline."
              action={
                <a href={getTelegramDmUrl()} target="_blank" rel="noopener noreferrer">
                  <Button variant="sky" size="sm">
                    Contact Us in DM
                  </Button>
                </a>
              }
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {proposals.map((prop) => (
                <Card key={prop.id} variant="bento" className="flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge
                        tone={
                          prop.status === "accepted"
                            ? "leaf"
                            : prop.status === "rejected"
                              ? "danger"
                              : prop.status === "sent"
                                ? "sky"
                                : "neutral"
                        }
                      >
                        {prop.status} • v{prop.version}
                      </Badge>
                      <span className="font-mono-spec text-[15px] font-bold text-[var(--ac-accent)]">
                        {prop.price} {prop.currency}
                      </span>
                    </div>

                    <h2 className="mt-3 text-[18px] font-extrabold">{prop.title}</h2>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ac-ink-muted)]">
                      {prop.description}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <Badge tone="neutral">{VIDEO_FORMAT_LABELS[prop.format]}</Badge>
                      <Badge tone="neutral">{EDITING_STYLE_LABELS[prop.style]}</Badge>
                      <Badge tone="neutral">{prop.revisionsAllowed} Revisions</Badge>
                    </div>
                    {prop.rejectionReason && (
                      <p className="mt-2 text-[12px] text-[var(--ac-danger)]">
                        Rejection note: {prop.rejectionReason}
                      </p>
                    )}
                  </div>

                  {prop.status === "sent" && (
                    <div className="flex flex-wrap gap-2.5 border-t border-dashed border-[var(--ac-border-subtle)] pt-3">
                      <Button
                        variant="leaf"
                        size="sm"
                        loading={busyAction}
                        onClick={() => void handleAcceptProposal(prop.id)}
                      >
                        <AppIcon icon={CheckmarkCircle02Icon} size={15} />
                        Accept Proposal
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setRejectTarget(prop)}
                      >
                        Reject
                      </Button>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Active & Completed Projects */}
        <section className="space-y-4">
          <SectionHeader eyebrow="Production" title="Your Projects" numeral="02" />

          {projectsQuery.isLoading ? (
            <Skeleton className="h-44 rounded-[18px]" />
          ) : projects.length === 0 ? (
            <EmptyState
              title="No active projects"
              description="Once you accept a proposal, your project initiates immediately and appears here."
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {projects.map((proj) => (
                <Card key={proj.id} variant="bento" className="flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge
                        tone={
                          proj.status === "paid_closed" || proj.status === "approved"
                            ? "leaf"
                            : proj.status === "in_review"
                              ? "sky"
                              : proj.status === "revision_requested"
                                ? "warning"
                                : "accent"
                        }
                      >
                        {proj.status.replace("_", " ")}
                      </Badge>
                      <Badge tone={proj.paymentStatus === "paid" ? "leaf" : "neutral"}>
                        Payment: {proj.paymentStatus}
                      </Badge>
                    </div>

                    <h2 className="mt-3 text-[18px] font-extrabold">{proj.title}</h2>
                    <div className="font-mono-spec mt-2 flex flex-wrap gap-3 text-[12px] text-[var(--ac-ink-muted)]">
                      <span>Editor: {proj.assignedEditor}</span>
                      <span>
                        Revisions: {proj.revisionCount}/{proj.revisionsAllowed}
                      </span>
                      <span>Due: {new Date(proj.deadline).toLocaleDateString()}</span>
                    </div>

                    {proj.latestDeliveryUrl && (
                      <div className="mt-3">
                        <a
                          href={proj.latestDeliveryUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[var(--ac-accent)] hover:underline"
                        >
                          <AppIcon icon={Link01Icon} size={15} />
                          Open Delivered Video Link
                        </a>
                      </div>
                    )}
                  </div>

                  {proj.status === "in_review" && (
                    <div className="flex flex-wrap gap-2.5 border-t border-dashed border-[var(--ac-border-subtle)] pt-3">
                      <Button
                        variant="leaf"
                        size="sm"
                        onClick={() => setApproveTarget(proj)}
                      >
                        Approve Final Cut
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setRevisionTarget(proj)}
                      >
                        Request Revision ({proj.revisionCount}/{proj.revisionsAllowed})
                      </Button>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Reject Proposal Modal */}
        <Modal
          open={Boolean(rejectTarget)}
          onClose={() => setRejectTarget(null)}
          title="Decline Proposal"
          description="Optionally share a quick note so Aymen & Amir can adjust and resend."
        >
          <form onSubmit={handleRejectProposal} className="space-y-4">
            <Textarea
              label="Reason (Optional)"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g., Need a faster deadline or slightly lower scope..."
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setRejectTarget(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="danger" loading={busyAction}>
                Confirm Reject
              </Button>
            </div>
          </form>
        </Modal>

        {/* Request Revision Modal */}
        <Modal
          open={Boolean(revisionTarget)}
          onClose={() => setRevisionTarget(null)}
          title="Request Revision"
          description={
            revisionTarget
              ? `Used ${revisionTarget.revisionCount} of ${revisionTarget.revisionsAllowed} included revisions.`
              : undefined
          }
        >
          <form onSubmit={handleRequestRevision} className="space-y-4">
            {revisionTarget &&
              revisionTarget.revisionCount >= revisionTarget.revisionsAllowed && (
                <Card variant="muted" padding="sm">
                  <p className="text-[12px] font-bold text-[var(--ac-warning)]">
                    This request exceeds your included allowance and will be flagged as an
                    Out-of-Scope Revision for founder review.
                  </p>
                </Card>
              )}
            <Textarea
              label="Revision Notes (Timecodes & Changes)"
              required
              minLength={5}
              value={revisionNotes}
              onChange={(e) => setRevisionNotes(e.target.value)}
              placeholder="00:14 — swap B-roll clip; 00:42 — soften music under voiceover..."
            />
            <div className="space-y-1.5">
              <label className="text-[13px] font-semibold">
                Attach Reference Screenshot (Optional via Cloudinary)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleReferenceUpload}
                className="block w-full text-[13px]"
              />
              {revisionRefUrl && (
                <p className="text-[12px] text-[var(--ac-accent)]">Image attached cleanly.</p>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setRevisionTarget(null)}>
                Cancel
              </Button>
              <Button type="submit" loading={busyAction}>
                Submit Revision
              </Button>
            </div>
          </form>
        </Modal>

        {/* Approve & Rate Modal */}
        <Modal
          open={Boolean(approveTarget)}
          onClose={() => setApproveTarget(null)}
          title="Approve Final Cut"
          description="Confirm you're happy with the deliverable and optionally leave a review."
        >
          <form onSubmit={handleApproveProject} className="space-y-4">
            <div>
              <p className="mb-2 text-[13px] font-semibold">Rating (1–5 Stars)</p>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-[10px] border-2 cursor-pointer ${
                      star <= rating
                        ? "border-[var(--ac-border)] bg-[var(--ac-accent)] text-[#FAF0E4]"
                        : "border-[var(--ac-border-subtle)] bg-[var(--ac-surface)] text-[var(--ac-ink-muted)]"
                    }`}
                  >
                    <AppIcon icon={StarIcon} size={18} />
                  </button>
                ))}
              </div>
            </div>
            <Textarea
              label="Testimonial (Optional)"
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="How was working with Aymen & Amir?"
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setApproveTarget(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="leaf" loading={busyAction}>
                Confirm Approval
              </Button>
            </div>
          </form>
        </Modal>

        {/* Profile & Cloudinary Avatar Modal */}
        <Modal
          open={profileOpen}
          onClose={() => setProfileOpen(false)}
          title="Edit Profile & Avatar"
          description="Profile photos are stored securely on Cloudinary."
        >
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <Input
              label="Display Name"
              required
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
            />
            <Input
              label="Channel / Brand Name"
              value={profileBrand}
              onChange={(e) => setProfileBrand(e.target.value)}
            />
            <div className="space-y-1.5">
              <label className="inline-flex items-center gap-1.5 text-[13px] font-semibold">
                <AppIcon icon={Upload01Icon} size={15} />
                Upload New Profile Photo
              </label>
              <input
                type="file"
                accept="image/*"
                disabled={uploadingAvatar}
                onChange={handleAvatarUpload}
                className="block w-full text-[13px]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setProfileOpen(false)}>
                Close
              </Button>
              <Button type="submit" loading={busyAction || uploadingAvatar}>
                Save Changes
              </Button>
            </div>
          </form>
        </Modal>
      </main>
    </>
  );
}
