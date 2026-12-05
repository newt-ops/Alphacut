import type { UserPublic } from "@alphacut/types";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link01Icon, TelegramIcon, UserIcon } from "@hugeicons/core-free-icons";
import { TgButton, TgCard, TgSection } from "../components/TgPrimitives";
import { MINIAPP_CONFIG } from "../lib/api";
import { openExternalUrl, openTelegramChat, triggerHaptic } from "../lib/telegram";

export function AccountView({ user }: { user: UserPublic }) {
  return (
    <div className="tg-enter space-y-4">
      <TgCard className="flex items-center gap-3.5">
        {user.avatarUrl ? (
          <img
            src={user.avatarUrl}
            alt={user.name}
            className="h-12 w-12 rounded-full border border-[var(--tg-separator)] object-cover"
          />
        ) : (
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--tg-secondary-bg)] text-[var(--tg-hint)]">
            <HugeiconsIcon icon={UserIcon} size={22} />
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate text-[16px] font-bold">{user.name}</p>
          <p className="truncate text-[13px] text-[var(--tg-hint)]">{user.email}</p>
        </div>
      </TgCard>

      <TgSection title="Linked Identity">
        <div className="divide-y divide-[var(--tg-separator)] text-[14px]">
          <div className="flex justify-between px-4 py-3">
            <span className="text-[var(--tg-hint)]">Telegram</span>
            <span className="font-semibold">
              {user.telegramUsername ? `@${user.telegramUsername}` : "Connected"}
            </span>
          </div>
          {user.brandName && (
            <div className="flex justify-between px-4 py-3">
              <span className="text-[var(--tg-hint)]">Channel / Brand</span>
              <span className="font-semibold">{user.brandName}</span>
            </div>
          )}
        </div>
      </TgSection>

      <div className="space-y-2.5">
        <TgButton
          onClick={() => {
            triggerHaptic("light");
            openTelegramChat(`https://t.me/${MINIAPP_CONFIG.dmHandle}`);
          }}
        >
          <HugeiconsIcon icon={TelegramIcon} size={17} />
          Message AlphaCut DM
        </TgButton>
        <TgButton
          variant="secondary"
          onClick={() => {
            triggerHaptic("light");
            openExternalUrl(`${MINIAPP_CONFIG.webUrl}/portal`);
          }}
        >
          <HugeiconsIcon icon={Link01Icon} size={17} />
          Open Web Client Portal
        </TgButton>
      </div>
    </div>
  );
}
