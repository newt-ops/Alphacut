import { HugeiconsIcon } from "@hugeicons/react";
import { Link01Icon, TelegramIcon } from "@hugeicons/core-free-icons";
import { TgButton, TgCard } from "../components/TgPrimitives";
import { MINIAPP_CONFIG } from "../lib/api";
import { openExternalUrl, triggerHaptic } from "../lib/telegram";

export function NotLinkedView({
  inTelegram,
  onRetry,
}: {
  inTelegram: boolean;
  onRetry: () => void;
}) {
  return (
    <div className="tg-enter space-y-4">
      <TgCard className="space-y-3 text-center">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--tg-button)]/15 text-[var(--tg-link)]">
          <HugeiconsIcon icon={TelegramIcon} size={24} />
        </div>
        <h2 className="text-[18px] font-bold">
          {inTelegram ? "Connect Your Web Account" : "Open Inside Telegram"}
        </h2>
        <p className="text-[13px] leading-relaxed text-[var(--tg-subtitle)]">
          {inTelegram
            ? "Sign in to your AlphaCut web account and tap Connect Telegram Bot so your proposals and projects sync here."
            : "This Mini App authenticates natively using Telegram initData. Open it from @alpha_cut_bot inside Telegram."}
        </p>
      </TgCard>

      <TgButton
        onClick={() => {
          triggerHaptic("light");
          openExternalUrl(`${MINIAPP_CONFIG.webUrl}/link-telegram`);
        }}
      >
        <HugeiconsIcon icon={Link01Icon} size={17} />
        Connect Account on Web
      </TgButton>

      <TgButton
        variant="secondary"
        onClick={() => {
          triggerHaptic("light");
          onRetry();
        }}
      >
        Check Connection Again
      </TgButton>
    </div>
  );
}
