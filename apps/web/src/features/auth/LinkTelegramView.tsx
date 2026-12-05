"use client";

import {
  AppIcon,
  Badge,
  Button,
  Card,
  CheckmarkCircle02Icon,
  Skeleton,
  SketchButton,
  TelegramIcon,
  toast,
} from "@alphacut/ui";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";
import { useCurrentUser } from "@/lib/auth";

export function LinkTelegramView() {
  const router = useRouter();
  const { data: user, isLoading, refetch } = useCurrentUser();

  const linkQuery = useQuery({
    queryKey: ["auth", "telegram-link", user?.id],
    queryFn: () =>
      apiRequest<{ botUrl: string }>("/api/auth/telegram-link", {
        method: "POST",
      }),
    enabled: Boolean(user && !user.telegramLinked),
  });

  if (isLoading) {
    return <Skeleton className="h-72 w-full rounded-[18px]" />;
  }

  if (!user) {
    return (
      <Card variant="bento" padding="lg" className="w-full space-y-4">
        <h1 className="font-doodle text-[24px]">Sign in first</h1>
        <p className="text-[14px] text-[var(--ac-ink-muted)]">
          You need an active AlphaCut session to connect your Telegram bot.
        </p>
        <Link href="/login">
          <SketchButton variant="alpha-bronze" className="w-full">
            Go to Sign In
          </SketchButton>
        </Link>
      </Card>
    );
  }

  if (user.telegramLinked) {
    return (
      <Card variant="bento" padding="lg" className="w-full space-y-5">
        <Badge tone="leaf">Connected</Badge>
        <h1 className="font-doodle text-[26px]">Telegram Linked!</h1>
        <p className="text-[14px] text-[var(--ac-ink-muted)]">
          Connected as{" "}
          <strong>
            {user.telegramUsername ? `@${user.telegramUsername}` : "Verified Telegram User"}
          </strong>
          . You will receive proposal alerts and delivery updates directly inside Telegram.
        </p>
        <SketchButton
          variant="alpha-bronze"
          className="w-full"
          onClick={() => router.push("/portal")}
        >
          Open Client Portal
        </SketchButton>
      </Card>
    );
  }

  const botUrl = linkQuery.data?.botUrl;

  return (
    <Card variant="bento" padding="lg" className="w-full space-y-5">
      <div className="flex items-center justify-between gap-2">
        <Badge tone="sky">Step 2 of 2</Badge>
        <span className="font-mono-spec text-[11px] font-bold text-[var(--ac-ink-muted)]">
          @alpha_cut_bot
        </span>
      </div>

      <div>
        <h1 className="font-doodle text-[26px] leading-tight">Connect Telegram Bot</h1>
        <p className="mt-2 text-[14px] leading-relaxed text-[var(--ac-ink-muted)]">
          Tap the button below to open <strong>@alpha_cut_bot</strong> in Telegram and tap{" "}
          <strong>Start</strong>. Once linked, you get instant proposal alerts and can accept or
          reject proposals inside the native Mini App.
        </p>
      </div>

      {botUrl ? (
        <a href={botUrl} target="_blank" rel="noopener noreferrer" className="block">
          <SketchButton variant="duo-sky" className="w-full">
            <AppIcon icon={TelegramIcon} size={18} />
            Connect Telegram Bot
          </SketchButton>
        </a>
      ) : (
        <Button
          loading={linkQuery.isFetching}
          onClick={() => void linkQuery.refetch()}
          className="w-full"
        >
          Generate Telegram Link
        </Button>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-[var(--ac-border-subtle)] pt-4">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={async () => {
            const refreshed = await refetch();
            if (refreshed.data?.telegramLinked) {
              toast.success("Telegram linked!", "Taking you to your Client Portal.");
              router.push("/portal");
            } else {
              toast.info(
                "Not linked yet",
                "Tap Start inside @alpha_cut_bot in Telegram, then check again.",
              );
            }
          }}
        >
          <AppIcon icon={CheckmarkCircle02Icon} size={15} />
          I Clicked Start — Check Status
        </Button>

        <Link
          href="/portal"
          className="text-[13px] font-bold text-[var(--ac-ink-muted)] hover:text-[var(--ac-ink)]"
        >
          Skip for now →
        </Link>
      </div>
    </Card>
  );
}
