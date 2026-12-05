import { Card, SectionHeader } from "@alphacut/ui";

export type LegalDocKey = "privacy" | "terms" | "disclaimer" | "cookies";

interface LegalSection {
  heading: string;
  body: string;
}

const LEGAL_DOCUMENTS: Record<LegalDocKey, { title: string; sections: LegalSection[] }> = {
  privacy: {
    title: "Privacy Policy",
    sections: [
      {
        heading: "1. Information We Collect",
        body: "When you register or use AlphaCut, we collect your name, email address, optional brand name, optional profile avatar URL, Google OAuth identifier (when using Continue with Google), linked Telegram user ID and username, proposal/project metadata, external video delivery links, and optional ratings/testimonials.",
      },
      {
        heading: "2. How We Use Information",
        body: "We process this information strictly to authenticate your account, link your Telegram notifications, deliver custom editing proposals, track revision counts and project milestones, and maintain manual billing records.",
      },
      {
        heading: "3. Infrastructure & Third-Party Providers",
        body: "AlphaCut operates on MongoDB Atlas (database), Cloudinary (avatars, portfolio previews, and simple reference files), Resend (6-digit verification codes), Telegram Bot API (account linking and notifications), Vercel (web & Mini App hosting), Render (API hosting), and Cloudflare (DNS/security). Payments are settled manually outside the app via DM; no third-party payment gateway stores card data on AlphaCut.",
      },
      {
        heading: "4. Retention & Your Rights",
        body: "Account and project records are retained while your account remains active or as required for accounting records. You may request access, correction, or deletion of your data at alphacutagency@gmail.com. Entity details: [Insert Registered Address / Legal Entity if applicable].",
      },
    ],
  },
  terms: {
    title: "Terms of Service",
    sections: [
      {
        heading: "1. Scope & Proposals",
        body: "AlphaCut provides short-form (9:16) and long-form (16:9) video editing services. Exact deliverables, style, turnaround deadline, price, and included revision count are agreed in DM and formalized in a custom proposal inside your Client Portal or Telegram Mini App.",
      },
      {
        heading: "2. Client Responsibilities",
        body: "Clients are responsible for supplying accessible raw footage links (such as Google Drive, Frame.io, or Dropbox), brand guidelines, and timely review feedback.",
      },
      {
        heading: "3. Revisions & Out-of-Scope Work",
        body: "Each proposal specifies the included revision rounds. Requests beyond the agreed allowance or outside the original brief are flagged as out-of-scope and may require an additional agreed fee before execution.",
      },
      {
        heading: "4. Payment & Intellectual Property",
        body: "Payments are arranged manually in DM unless otherwise agreed. Full usage rights to final delivered edits transfer to the client upon full manual settlement. AlphaCut retains the right to display completed work in its portfolio unless restricted by prior written NDA. Contact: alphacutagency@gmail.com.",
      },
    ],
  },
  disclaimer: {
    title: "Disclaimer",
    sections: [
      {
        heading: "1. Portfolio & Engagement Metrics",
        body: "Past view counts, retention curves, or engagement improvements shown on AlphaCut portfolio cards reflect historical client campaigns and do not guarantee identical performance or revenue outcomes on future uploads.",
      },
      {
        heading: "2. External Platforms & Storage",
        body: "AlphaCut delivers video cuts via external storage and review links (including Google Drive, Frame.io, Dropbox, and Vimeo) and integrates with Telegram. AlphaCut is not liable for downtime, algorithm changes, or policy actions on third-party platforms.",
      },
    ],
  },
  cookies: {
    title: "Cookie Policy",
    sections: [
      {
        heading: "1. Essential Authentication Cookies",
        body: "AlphaCut uses strictly necessary cookies (ac_access, ac_refresh, ac_csrf, and short-lived ac_oauth_state) to keep your session authenticated and protect against cross-site request forgery.",
      },
      {
        heading: "2. Preferences & Tracking",
        body: "Your Studio Cream / Dark Editing Suite theme preference is stored locally in browser storage (ac-theme). AlphaCut does not deploy third-party advertising or behavioral tracking cookies.",
      },
    ],
  },
};

export function LegalDocumentView({ docKey }: { docKey: LegalDocKey }) {
  const doc = LEGAL_DOCUMENTS[docKey];

  return (
    <section className="mx-auto max-w-4xl space-y-6 px-4 py-12 sm:px-6">
      <SectionHeader
        eyebrow="ALPHA CUT → Legal"
        title={doc.title}
        subtitle="Last updated: December 5, 2026 • AlphaCut Video Editing Agency"
      />
      <Card
        variant="bento"
        padding="lg"
        className="space-y-5 text-[14px] leading-relaxed text-[var(--ac-ink-muted)]"
      >
        {doc.sections.map((section) => (
          <div key={section.heading}>
            <h2 className="text-[16px] font-bold text-[var(--ac-ink)]">{section.heading}</h2>
            <p className="mt-1">{section.body}</p>
          </div>
        ))}
      </Card>
    </section>
  );
}
