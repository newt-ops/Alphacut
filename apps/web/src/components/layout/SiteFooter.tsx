"use client";

import Link from "next/link";
import {
  AlphaCutMonogram,
  AppIcon,
  Copy01Icon,
  SketchButton,
  TelegramIcon,
  toast,
} from "@alphacut/ui";
import { getTelegramDmUrl } from "@/lib/env";

const LEGAL_LINKS = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/disclaimer", label: "Disclaimer" },
  { href: "/cookies", label: "Cookie Policy" },
];

export function SiteFooter() {
  const copyContact = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`Copied ${label}`);
    } catch {
      toast.info(label, value);
    }
  };

  return (
    <footer className="mx-auto mt-16 w-full max-w-[1260px] px-4 pb-12 sm:px-6">
      <div className="rounded-[24px] border-[3px] border-[var(--ac-border)] bg-[var(--ac-surface)] p-6 [box-shadow:var(--ac-shadow-card)] sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-doodle text-[26px] leading-[1.08] text-[var(--ac-ink)] sm:text-[34px]">
              START YOUR NEXT CUT.
            </h2>
            <p className="mt-1.5 text-[14px] text-[var(--ac-ink-muted)]">
              Direct desk access with Aymen &amp; Amir — copy a handle or message us in Telegram DM.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void copyContact("@Alphacut_co", "Telegram @Alphacut_co")}
              className="font-mono-spec inline-flex cursor-pointer items-center gap-2 rounded-[14px] border-2 border-[var(--ac-border)] bg-[var(--ac-surface-muted)] px-4 py-2.5 text-[12.5px] font-bold text-[var(--ac-ink)] [box-shadow:3px_3px_0px_var(--ac-border)] transition-transform hover:-translate-x-[1px] hover:-translate-y-[1px] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
            >
              <AppIcon icon={TelegramIcon} size={15} />
              <span>@Alphacut_co</span>
              <AppIcon icon={Copy01Icon} size={13} className="opacity-65" />
            </button>

            <button
              type="button"
              onClick={() => void copyContact("alphacutagency@gmail.com", "alphacutagency@gmail.com")}
              className="font-mono-spec inline-flex cursor-pointer items-center gap-2 rounded-[14px] border-2 border-[var(--ac-border)] bg-[var(--ac-surface-muted)] px-4 py-2.5 text-[12.5px] font-bold text-[var(--ac-ink)] [box-shadow:3px_3px_0px_var(--ac-border)] transition-transform hover:-translate-x-[1px] hover:-translate-y-[1px] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
            >
              <span>alphacutagency@gmail.com</span>
              <AppIcon icon={Copy01Icon} size={13} className="opacity-65" />
            </button>

            <a href={getTelegramDmUrl()} target="_blank" rel="noopener noreferrer">
              <SketchButton variant="alpha-bronze">BOOK A CUT →</SketchButton>
            </a>
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-4 border-t-[1.5px] border-dashed border-[var(--ac-border-subtle)] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <AlphaCutMonogram size="sm" />
            <span className="font-mono-spec text-[12px] text-[var(--ac-ink-muted)]">
              © {new Date().getFullYear()} AlphaCut Agency • Aymen &amp; Amir
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[13px] font-semibold text-[var(--ac-ink-muted)]">
            {LEGAL_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="transition-colors hover:text-[var(--ac-ink)]"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
