import Link from "next/link";
import {
  AppIcon,
  Badge,
  Card,
  ColorPickerIcon,
  Film02Icon,
  KeyframesMultipleIcon,
  Layers01Icon,
  PlayIcon,
  Scissor01Icon,
  SectionHeader,
  SketchButton,
  SparklesIcon,
  TelegramIcon,
  Video02Icon,
  VolumeHighIcon,
} from "@alphacut/ui";
import { getTelegramDmUrl, publicEnv } from "@/lib/env";
import { GradeWipeShowcase } from "./GradeWipeShowcase";
import { TestimonialsSection } from "./TestimonialsSection";

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: "AlphaCut",
  url: publicEnv.webUrl,
  email: "alphacutagency@gmail.com",
  founder: [
    { "@type": "Person", name: "Aymen", jobTitle: "Co-Founder & Video Editor" },
    { "@type": "Person", name: "Amir", jobTitle: "Co-Founder & Video Editor" },
  ],
  sameAs: [getTelegramDmUrl()],
};

const SIGNATURE_STYLES = [
  {
    code: "01",
    name: "Viral Animation Breakdowns",
    format: "9:16 & 16:9",
    icon: SparklesIcon,
    desc: "Kinetic typography, rapid motion overlays, and punchy beat-synced hooks built for maximum scroll-stop.",
  },
  {
    code: "02",
    name: "Cinematic Short-Film",
    format: "ACES LUT",
    icon: ColorPickerIcon,
    desc: "Film-grade color grading, atmospheric foley soundscapes, and deliberate narrative pacing.",
  },
  {
    code: "03",
    name: "SaaS Animations",
    format: "60FPS UI",
    icon: KeyframesMultipleIcon,
    desc: "Crisp product UI callouts, smooth motion curves, and high-converting launch explainers.",
  },
  {
    code: "04",
    name: "Hook-Driven Talking-Head",
    format: "AVD +74%",
    icon: Video02Icon,
    desc: "Pattern interrupts every 4–6 seconds, dynamic reframing, and bespoke retention captions.",
  },
  {
    code: "05",
    name: "Storytelling & Explainer",
    format: "V1–A4",
    icon: Layers01Icon,
    desc: "Calm, authoritative documentary pacing with layered visual references and clean audio mix.",
  },
];

const WORKFLOW_STEPS = [
  { step: "01", title: "Register & Link Telegram", body: "Sign up with Google or Email OTP, then bind @alpha_cut_bot in one tap." },
  { step: "02", title: "Discuss Deal in DM", body: "Message @Alphacut_co directly in Telegram DM to lock scope, style, and timeline." },
  { step: "03", title: "1-Tap Proposal Decision", body: "Review your custom quote in the Client Portal or Telegram Mini App and accept or reject." },
  { step: "04", title: "Edit, Deliver & Settle", body: "Receive Google Drive or Frame.io cuts, request revisions if needed, approve, and settle manually in DM." },
];

export function HomeView() {
  return (
    <div className="mx-auto max-w-6xl space-y-20 px-4 py-10 sm:px-6 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />

      <section className="rounded-[22px] border-[3px] border-[var(--ac-border)] bg-[var(--ac-artboard)] p-6 [box-shadow:var(--ac-shadow-card)] sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="accent">Aymen &amp; Amir</Badge>
            <Badge tone="leaf">Retention-First Studio</Badge>
            <Badge tone="sky">Telegram Mini App Ready</Badge>
          </div>
          <span className="font-mono-spec rounded-full border-[1.5px] border-[var(--ac-border)] bg-[var(--ac-surface-muted)] px-3 py-1 text-[11px] font-bold">
            00:01:24:18
          </span>
        </div>

        <div className="mt-7 grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <h1 className="font-doodle text-[34px] leading-[1.08] text-[var(--ac-ink)] sm:text-[52px]">
              Editing Built for Speed &amp; Retention.
            </h1>
            <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-[var(--ac-ink-muted)]">
              AlphaCut is run directly by co-founders <strong className="text-[var(--ac-ink)]">Aymen</strong> and{" "}
              <strong className="text-[var(--ac-ink)]">Amir</strong>. Chat in Telegram DM, accept
              tailored proposals in one tap, and track every frame from rough cut to final master.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <a href={getTelegramDmUrl()} target="_blank" rel="noopener noreferrer">
                <SketchButton variant="alpha-bronze">Book a Cut →</SketchButton>
              </a>
              <Link href="/portfolio">
                <SketchButton variant="alpha-cream">Watch Showreel</SketchButton>
              </Link>
              <Link href="/register">
                <SketchButton variant="duo-sky">Client Portal</SketchButton>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <Card variant="muted" className="flex flex-col gap-2">
              <AppIcon icon={Scissor01Icon} size={22} className="text-[var(--ac-accent)]" />
              <p className="font-mono-spec text-[11px] font-bold text-[var(--ac-ink-muted)]">
                01 // RAZOR PACING
              </p>
              <p className="text-[15px] font-bold">Short-Form 9:16 &amp; Long-Form 16:9</p>
            </Card>
            <Card variant="muted" className="flex flex-col gap-2">
              <AppIcon icon={VolumeHighIcon} size={22} className="text-[var(--ac-accent)]" />
              <p className="font-mono-spec text-[11px] font-bold text-[var(--ac-ink-muted)]">
                02 // FOLEY MIX
              </p>
              <p className="text-[15px] font-bold">-14 LUFS Broadcast Audio Polish</p>
            </Card>
            <Card variant="muted" className="flex flex-col gap-2">
              <AppIcon icon={Film02Icon} size={22} className="text-[var(--ac-accent)]" />
              <p className="font-mono-spec text-[11px] font-bold text-[var(--ac-ink-muted)]">
                03 // ZERO FRICTION
              </p>
              <p className="text-[15px] font-bold">Google Drive &amp; Frame.io Delivery</p>
            </Card>
            <Card variant="muted" className="flex flex-col gap-2">
              <AppIcon icon={TelegramIcon} size={22} className="text-[var(--ac-sky)]" />
              <p className="font-mono-spec text-[11px] font-bold text-[var(--ac-ink-muted)]">
                04 // NATIVE BOT
              </p>
              <p className="text-[15px] font-bold">Instant Mini App Fast Actions</p>
            </Card>
          </div>
        </div>
      </section>

      <GradeWipeShowcase />

      <section className="space-y-8">
        <SectionHeader
          eyebrow="ALPHA CUT → Signature Styles"
          title="Five Editing Disciplines"
          numeral="01"
          subtitle="Every cut is engineered around opening hook strength, visual variety, and clean sound design."
        />

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {SIGNATURE_STYLES.map((item) => (
            <Card key={item.code} variant="bento" className="flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-[12px] border-2 border-[var(--ac-border)] bg-[var(--ac-surface-muted)] text-[var(--ac-accent)]">
                    <AppIcon icon={item.icon} size={20} />
                  </span>
                  <span className="font-mono-spec rounded-full border-[1.5px] border-[var(--ac-border)] bg-[var(--ac-surface-muted)] px-2.5 py-0.5 text-[11px] font-bold">
                    {item.format}
                  </span>
                </div>
                <h3 className="mt-4 text-[18px] font-extrabold tracking-[-0.01em]">{item.name}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[var(--ac-ink-muted)]">
                  {item.desc}
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-dashed border-[var(--ac-border-subtle)] pt-3">
                <span className="font-mono-spec text-[11px] font-bold text-[var(--ac-accent)]">
                  STYLE // {item.code}
                </span>
                <Link
                  href="/portfolio"
                  className="inline-flex items-center gap-1 text-[13px] font-bold text-[var(--ac-ink)] hover:text-[var(--ac-accent)]"
                >
                  <AppIcon icon={PlayIcon} size={14} />
                  See Samples
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-8">
        <SectionHeader
          eyebrow="ALPHA CUT → Production Pipeline"
          title="DM to Final Cut"
          numeral="02"
          subtitle="No bloated onboarding questionnaires—talk directly with your editors and approve in Telegram."
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW_STEPS.map((item) => (
            <Card key={item.step} className="flex flex-col gap-2">
              <span className="font-mono-spec text-[12px] font-bold text-[var(--ac-accent)]">
                STEP // {item.step}
              </span>
              <h3 className="text-[16px] font-extrabold">{item.title}</h3>
              <p className="text-[13px] leading-relaxed text-[var(--ac-ink-muted)]">{item.body}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-8">
        <SectionHeader eyebrow="ALPHA CUT → Social Proof" title="Client Feedback" numeral="03" />
        <TestimonialsSection />
      </section>
    </div>
  );
}
