import Link from "next/link";
import {
  AppIcon,
  Card,
  KeyframesMultipleIcon,
  Scissor01Icon,
  VolumeHighIcon,
} from "@alphacut/ui";
import { getTelegramDmUrl, publicEnv } from "@/lib/env";
import { GradeWipeShowcase } from "./GradeWipeShowcase";
import { HomeHeroReelTrigger } from "./HomeHeroReelTrigger";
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

const STUDIO_PILLARS = [
  {
    icon: Scissor01Icon,
    badge: "00:00:03:00",
    title: "Frame-Accurate Pacing",
    desc: "Tight J-cuts, zero dead air, and intentional pattern interrupts engineered to hook viewers inside the first three seconds.",
    spec: "PREMIERE PRO • RETENTION GRAPH",
  },
  {
    icon: KeyframesMultipleIcon,
    badge: "60FPS BEZIER",
    title: "Bespoke 3D Motion & HUDs",
    desc: "Hand-keyframed After Effects camera moves, tactile callouts, and branded visual storytelling—never recycled templates.",
    spec: "AFTER EFFECTS • CUSTOM RIGS",
  },
  {
    icon: VolumeHighIcon,
    badge: "-14 LUFS ACES",
    title: "Tactile Foley & Filmic Grade",
    desc: "Layered risers, crisp dialogue leveling, and warm ACES color grading that give every upload a signature cinema finish.",
    spec: "DAVINCI RESOLVE • SOUND MIX",
  },
];

export function HomeView() {
  return (
    <div className="mx-auto max-w-[1260px] space-y-16 px-4 pb-8 pt-2 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />

      {/* Editorial Hero Stage */}
      <section aria-labelledby="hero-display-title" className="flex flex-col justify-between pt-4">
        {/* Top Row: Stacked 3-Line Display Headline + Mid-Canvas Sub-Copy + Far-Right Reel Trigger */}
        <div className="grid items-start gap-7 lg:grid-cols-[1.15fr_0.85fr_auto] lg:gap-8 lg:pt-3">
          <div>
            <h1
              id="hero-display-title"
              className="font-doodle text-[50px] uppercase leading-[0.96] text-[var(--ac-ink)] sm:text-[72px] lg:text-[86px]"
            >
              <span className="block">HOOK.</span>
              <span className="block">RETAIN.</span>
              <span className="block">SCALE.</span>
            </h1>
          </div>

          <div className="max-w-sm lg:mt-14">
            <h2 className="text-[17px] font-extrabold tracking-[-0.01em] text-[var(--ac-ink)]">
              Unlock High-Retention Storytelling
            </h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-[var(--ac-ink-muted)]">
              Frame-accurate YouTube &amp; short-form edits engineered by{" "}
              <strong className="text-[var(--ac-ink)]">Aymen &amp; Amir</strong> to turn casual
              clicks into loyal subscribers.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Link
                href="/portfolio"
                className="font-mono-spec inline-flex items-center rounded-full border-2 border-[var(--ac-border)] bg-[var(--ac-surface)] px-3.5 py-1.5 text-[11.5px] font-bold text-[var(--ac-ink)] transition-colors hover:bg-[var(--ac-surface-muted)]"
              >
                Explore Portfolio →
              </Link>
              <Link
                href="/register"
                className="font-mono-spec text-[12px] font-bold text-[var(--ac-accent)] underline-offset-4 hover:underline"
              >
                Client Portal
              </Link>
            </div>
          </div>

          <HomeHeroReelTrigger />
        </div>

        {/* Mid-Hero Horizontal Bezier Retention Curve Ribbon */}
        <div className="pointer-events-none my-2 h-16 w-full lg:-mb-3 lg:mt-2" aria-hidden="true">
          <svg viewBox="0 0 1200 68" preserveAspectRatio="none" className="h-full w-full overflow-visible">
            <defs>
              <linearGradient id="ac-bezier-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="var(--ac-accent)" stopOpacity="0.15" />
                <stop offset="35%" stopColor="var(--ac-accent)" stopOpacity="0.95" />
                <stop offset="75%" stopColor="var(--ac-accent)" stopOpacity="0.95" />
                <stop offset="100%" stopColor="var(--ac-accent)" stopOpacity="0.2" />
              </linearGradient>
            </defs>
            <path
              d="M 0 42 C 210 10, 390 62, 610 34 C 820 8, 995 54, 1200 28"
              fill="none"
              stroke="url(#ac-bezier-grad)"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <circle cx="315" cy="36" r="5" fill="var(--ac-surface)" stroke="var(--ac-accent)" strokeWidth="2.5" />
            <circle cx="610" cy="34" r="6" fill="var(--ac-accent)" className="animate-pulse" />
            <circle cx="910" cy="35" r="5" fill="var(--ac-surface)" stroke="var(--ac-accent)" strokeWidth="2.5" />
          </svg>
        </div>

        {/* Bottom Row: Overlapping Asymmetrical Bento Stack + Aymen & Amir Dual-Visor Studio Card */}
        <div className="mt-4 grid items-end gap-8 lg:grid-cols-[1fr_1.15fr] lg:gap-10">
          {/* Bottom-Left Overlapping Bento Stack */}
          <div className="relative flex max-w-[470px] flex-col gap-4 sm:block sm:min-h-[315px]">
            {/* Tall Cream Surface Card */}
            <article className="relative z-10 flex flex-col justify-between gap-5 rounded-[24px] border-[3px] border-[var(--ac-border)] bg-[var(--ac-surface)] p-6 [box-shadow:var(--ac-shadow-card)] sm:min-h-[310px] sm:w-[58%]">
              <span
                aria-hidden="true"
                className="inline-flex h-11 w-11 items-center justify-center rounded-[13px] border-2 border-[var(--ac-border)] bg-[var(--ac-surface-muted)] text-[var(--ac-ink)]"
              >
                <AppIcon icon={Scissor01Icon} size={21} />
              </span>

              <h3 className="font-doodle text-[32px] leading-[1.04] text-[var(--ac-ink)]">
                <span className="block">Cut.</span>
                <span className="block">Pace.</span>
                <span className="block">Convert.</span>
              </h3>

              <p className="font-mono-spec text-[11px] font-medium leading-relaxed text-[var(--ac-ink-muted)]">
                Precision retention editing at your fingertips.
              </p>
            </article>

            {/* Overlapping Burnished Bronze Stat Card */}
            <article
              className="relative z-20 flex flex-col justify-between gap-4 rounded-[24px] border-[3px] border-[var(--ac-border)] p-5 text-[#FFF9F2] [box-shadow:var(--ac-shadow-card)] transition-transform duration-200 hover:-translate-y-1 sm:absolute sm:bottom-0 sm:right-0 sm:min-h-[186px] sm:w-[54%]"
              style={{
                background: "linear-gradient(145deg, var(--ac-accent) 0%, #8F531E 100%)",
              }}
            >
              <div>
                <p className="font-doodle text-[36px] leading-none text-[#FFF9F2]">+74% AVD</p>
                <p className="mt-1.5 text-[13px] font-semibold text-[#FFF9F2]/90">
                  Average View Duration Boost
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 border-t-[1.5px] border-dashed border-[#FFF9F2]/35 pt-2.5">
                <div className="inline-flex items-center" aria-hidden="true">
                  <span className="font-mono-spec inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#FFF9F2] bg-[#3E1B11] text-[10px] font-bold text-[#FAF0E4]">
                    YT
                  </span>
                  <span className="font-mono-spec -ml-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#FFF9F2] bg-[#B87333] text-[10px] font-bold text-[#FAF0E4]">
                    4K
                  </span>
                  <span className="font-mono-spec -ml-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#FFF9F2] bg-[#191B20] text-[10px] font-bold text-[#FAF0E4]">
                    AC
                  </span>
                </div>
                <span className="font-mono-spec text-[10.5px] font-bold text-[#FFF9F2]">
                  +40 Creators Scaled
                </span>
              </div>
            </article>
          </div>

          {/* Bottom-Right: Aymen & Amir Dual-Visor Studio Card */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-[28px] border-[3px] border-[var(--ac-border)] bg-[var(--ac-surface)] px-5 pt-5 [box-shadow:var(--ac-shadow-card)]">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-spec inline-flex items-center gap-2 rounded-full border-[1.5px] border-[var(--ac-border)] bg-[var(--ac-surface-muted)] px-3 py-1 text-[11px] font-bold text-[var(--ac-ink)]">
                <span className="h-2 w-2 rounded-full bg-[var(--ac-accent)]" aria-hidden="true" />
                00:01:14:08 • 60FPS ACES
              </span>
              <span className="font-mono-spec rounded-full border-[1.5px] border-[var(--ac-border)] bg-[var(--ac-surface-muted)] px-3 py-1 text-[11px] font-bold text-[var(--ac-ink)]">
                AYMEN &amp; AMIR // EDIT DESK
              </span>
            </div>

            <div
              className="relative flex h-[285px] w-full items-end justify-center"
              aria-label="Editorial studio illustration of co-founders Aymen and Amir"
            >
              <svg viewBox="0 0 540 300" preserveAspectRatio="xMidYMax slice" className="h-full w-full">
                <defs>
                  <linearGradient id="visor-espresso" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#5B2C1E" />
                    <stop offset="48%" stopColor="#3E1B11" />
                    <stop offset="100%" stopColor="#210D07" />
                  </linearGradient>
                  <linearGradient id="visor-bronze" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#E29A4E" />
                    <stop offset="50%" stopColor="#B87333" />
                    <stop offset="100%" stopColor="#874C19" />
                  </linearGradient>
                  <linearGradient id="coat-left" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#342622" />
                    <stop offset="100%" stopColor="#1B1311" />
                  </linearGradient>
                  <linearGradient id="coat-right" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#2A201D" />
                    <stop offset="100%" stopColor="#140E0C" />
                  </linearGradient>
                </defs>

                <line x1="24" y1="68" x2="516" y2="68" stroke="var(--ac-border)" strokeWidth="1" strokeDasharray="4 4" opacity="0.35" />
                <line x1="24" y1="210" x2="516" y2="210" stroke="var(--ac-accent)" strokeWidth="1.2" opacity="0.4" />

                {/* Aymen */}
                <g>
                  <path d="M 55 300 C 62 232, 102 206, 165 206 C 228 206, 266 232, 274 300 Z" fill="url(#coat-left)" stroke="#23120D" strokeWidth="2.5" />
                  <rect x="145" y="168" width="40" height="44" rx="14" fill="#9E8276" />
                  <path d="M 118 112 C 118 72, 212 72, 212 112 L 208 158 C 208 184, 184 198, 165 198 C 146 198, 122 184, 122 158 Z" fill="#B5988B" />
                  <path d="M 116 112 C 116 66, 214 66, 214 112 C 204 92, 126 92, 116 112 Z" fill="#231410" />
                  <path d="M 108 124 C 108 62, 222 62, 222 124" fill="none" stroke="#3E1B11" strokeWidth="6" strokeLinecap="round" />
                  <rect x="98" y="102" width="134" height="58" rx="26" fill="url(#visor-espresso)" stroke="#FAF0E4" strokeWidth="2" />
                  <path d="M 165 106 L 165 156" stroke="rgba(250, 240, 228, 0.28)" strokeWidth="3" strokeLinecap="round" />
                  <path d="M 154 176 Q 165 180, 176 176" fill="none" stroke="#4D332B" strokeWidth="2.4" strokeLinecap="round" />
                  <rect x="118" y="246" width="94" height="24" rx="12" fill="#FAF0E4" stroke="#3E1B11" strokeWidth="2" />
                  <text x="165" y="262" textAnchor="middle" fill="#3E1B11" className="font-mono-spec" style={{ fontSize: "10px", fontWeight: 700 }}>
                    AYMEN • VFX
                  </text>
                </g>

                {/* Amir */}
                <g>
                  <path d="M 262 300 C 270 226, 314 198, 380 198 C 446 198, 488 226, 496 300 Z" fill="url(#coat-right)" stroke="#23120D" strokeWidth="2.5" />
                  <rect x="360" y="160" width="40" height="44" rx="14" fill="#8C7166" />
                  <path d="M 332 102 C 332 60, 428 60, 428 102 L 424 150 C 424 176, 400 190, 380 190 C 360 190, 336 176, 336 150 Z" fill="#A6897D" />
                  <path d="M 328 100 C 326 52, 434 52, 432 100 C 418 82, 342 82, 328 100 Z" fill="#1E120E" />
                  <path d="M 322 116 C 322 50, 438 50, 438 116" fill="none" stroke="#B87333" strokeWidth="6" strokeLinecap="round" />
                  <rect x="312" y="94" width="136" height="60" rx="27" fill="url(#visor-bronze)" stroke="#3E1B11" strokeWidth="2.4" />
                  <path d="M 380 98 L 380 150" stroke="rgba(255, 249, 242, 0.45)" strokeWidth="3.5" strokeLinecap="round" />
                  <path d="M 369 169 Q 380 173, 391 169" fill="none" stroke="#4D332B" strokeWidth="2.4" strokeLinecap="round" />
                  <rect x="330" y="246" width="100" height="24" rx="12" fill="#B87333" stroke="#FAF0E4" strokeWidth="2" />
                  <text x="380" y="262" textAnchor="middle" fill="#FAF0E4" className="font-mono-spec" style={{ fontSize: "10px", fontWeight: 700 }}>
                    AMIR • RHYTHM
                  </text>
                </g>
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* Studio Pipeline Pillars */}
      <section className="space-y-7 pt-4" aria-labelledby="capabilities-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono-spec text-[12px] font-bold tracking-[0.12em] text-[var(--ac-accent)]">
              01 // STUDIO PIPELINE
            </span>
            <h2
              id="capabilities-heading"
              className="font-doodle mt-1 text-[30px] leading-[1.05] text-[var(--ac-ink)] sm:text-[42px]"
            >
              CRAFTED FOR RETENTION.
            </h2>
          </div>

          <span className="font-mono-spec inline-flex items-center rounded-full border-[1.5px] border-[var(--ac-border)] bg-[var(--ac-surface-muted)] px-3.5 py-1 text-[11px] font-bold text-[var(--ac-ink)]">
            TWO-PASS QC BY AYMEN &amp; AMIR
          </span>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {STUDIO_PILLARS.map((pillar) => (
            <Card
              key={pillar.title}
              variant="bento"
              padding="lg"
              className="flex flex-col justify-between gap-5 transition-transform duration-200 hover:-translate-y-1"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-[13px] border-2 border-[var(--ac-border)] bg-[var(--ac-surface-muted)] text-[var(--ac-accent)]">
                    <AppIcon icon={pillar.icon} size={21} />
                  </span>
                  <span className="font-mono-spec text-[11px] font-bold text-[var(--ac-accent)]">
                    {pillar.badge}
                  </span>
                </div>
                <h3 className="mt-4 text-[17px] font-extrabold text-[var(--ac-ink)]">
                  {pillar.title}
                </h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ac-ink-muted)]">
                  {pillar.desc}
                </p>
              </div>
              <div className="font-mono-spec border-t border-dashed border-[var(--ac-border-subtle)] pt-3 text-[11px] font-bold text-[var(--ac-ink-muted)]">
                {pillar.spec}
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Interactive Grade Wipe */}
      <GradeWipeShowcase />

      {/* Client Testimonials */}
      <section className="space-y-6">
        <div>
          <span className="font-mono-spec text-[12px] font-bold tracking-[0.12em] text-[var(--ac-accent)]">
            02 // SOCIAL PROOF
          </span>
          <h2 className="font-doodle mt-1 text-[28px] leading-[1.08] text-[var(--ac-ink)] sm:text-[36px]">
            CLIENT FEEDBACK.
          </h2>
        </div>
        <TestimonialsSection />
      </section>
    </div>
  );
}
