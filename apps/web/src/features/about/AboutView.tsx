import {
  AlphaCutMonogram,
  AppIcon,
  Badge,
  Card,
  ColorPickerIcon,
  KeyframesMultipleIcon,
  SectionHeader,
  SketchButton,
  TelegramIcon,
} from "@alphacut/ui";
import { getTelegramDmUrl } from "@/lib/env";

const FOUNDERS = [
  {
    name: "Aymen",
    role: "Co-Founder & Video Editor",
    focus: "Retention Pacing, SaaS Animations & Platform Architecture",
    bio: "Obsessed with frame-accurate motion, clean visual systems, and cutting every wasted millisecond so viewers stay locked past the first 30 seconds.",
    tags: ["Motion UI", "Hook Design", "Systems"],
    icon: KeyframesMultipleIcon,
  },
  {
    name: "Amir",
    role: "Co-Founder & Video Editor",
    focus: "Cinematic Short-Film, Talking-Head & Story Architecture",
    bio: "Crafts narrative flow, ACES warm color grades, and layered soundscapes that turn raw talking-head footage into memorable brand stories.",
    tags: ["Color Grade", "Sound Mix", "Storytelling"],
    icon: ColorPickerIcon,
  },
];

export function AboutView() {
  return (
    <section className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6">
      <SectionHeader
        eyebrow="ALPHA CUT → The Studio"
        title="About Us"
        numeral="00"
        subtitle="Two co-founders, zero account-manager layers. When you DM AlphaCut, you speak directly with the editors cutting your timeline."
      />

      <div className="grid gap-6 md:grid-cols-2">
        {FOUNDERS.map((founder) => (
          <Card key={founder.name} variant="bento" padding="lg" className="flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <AlphaCutMonogram size="lg" />
                  <div>
                    <h2 className="font-doodle text-[26px] leading-none text-[var(--ac-ink)]">
                      {founder.name}
                    </h2>
                    <p className="mt-1.5 text-[14px] font-bold text-[var(--ac-accent)]">
                      {founder.role}
                    </p>
                  </div>
                </div>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-[12px] border-2 border-[var(--ac-border)] bg-[var(--ac-surface-muted)] text-[var(--ac-ink)]">
                  <AppIcon icon={founder.icon} size={20} />
                </span>
              </div>

              <p className="font-mono-spec mt-5 text-[12px] font-bold uppercase text-[var(--ac-ink-muted)]">
                {founder.focus}
              </p>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[var(--ac-ink)]">
                {founder.bio}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-[var(--ac-border-subtle)] pt-4">
              <div className="flex flex-wrap gap-2">
                {founder.tags.map((tag) => (
                  <Badge key={tag} tone="neutral">
                    {tag}
                  </Badge>
                ))}
              </div>
              <a
                href={getTelegramDmUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[var(--ac-accent)] hover:underline"
              >
                <AppIcon icon={TelegramIcon} size={15} />
                DM @Alphacut_co
              </a>
            </div>
          </Card>
        ))}
      </div>

      <Card variant="muted" padding="lg" className="flex flex-wrap items-center justify-between gap-6">
        <div>
          <h2 className="font-doodle text-[24px]">Want to test a cut with us?</h2>
          <p className="mt-1 text-[14px] text-[var(--ac-ink-muted)]">
            Send your reference style and rough footage link in DM—we reply directly.
          </p>
        </div>
        <a href={getTelegramDmUrl()} target="_blank" rel="noopener noreferrer">
          <SketchButton variant="alpha-bronze">Message Us in DM</SketchButton>
        </a>
      </Card>
    </section>
  );
}
