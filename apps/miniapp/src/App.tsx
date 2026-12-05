import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkCircle02Icon, Film01Icon } from "@hugeicons/core-free-icons";
import { useEffect, useState } from "react";
import { TgButton, TgCard } from "./components/TgPrimitives";
import { initTelegramMiniApp, triggerHaptic } from "./lib/telegram";

const TABS = ["Proposals", "Projects", "Account"] as const;
type TabKey = (typeof TABS)[number];

export function App() {
  const [inTelegram, setInTelegram] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("Proposals");

  useEffect(() => {
    setInTelegram(initTelegramMiniApp());
  }, []);

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-between px-4 pb-24 pt-4">
      <main className="tg-enter space-y-4">
        <header className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <HugeiconsIcon icon={Film01Icon} size={20} className="text-[var(--tg-link)]" />
            <h1 className="text-[18px] font-bold tracking-[-0.02em]">AlphaCut</h1>
          </div>
          <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--tg-hint)]">
            <HugeiconsIcon icon={CheckmarkCircle02Icon} size={14} className="text-[var(--tg-link)]" />
            {inTelegram ? "Telegram Native" : "Preview Mode"}
          </span>
        </header>

        <TgCard>
          <p className="text-[12px] font-semibold uppercase tracking-[0.04em] text-[var(--tg-hint)]">
            {activeTab}
          </p>
          <p className="mt-1.5 text-[15px] font-semibold">
            {activeTab === "Proposals" && "Incoming deals ready for 1-tap Accept or Reject."}
            {activeTab === "Projects" && "Track active edits and open external review links."}
            {activeTab === "Account" && "Linked AlphaCut web account & notification preferences."}
          </p>
        </TgCard>

        <TgButton
          onClick={() => {
            triggerHaptic("medium");
          }}
        >
          Ready for Phase 7 Actions
        </TgButton>
      </main>

      <nav
        aria-label="Mini App navigation"
        className="fixed inset-x-0 bottom-0 border-t border-[var(--tg-separator)] bg-[var(--tg-section-bg)]/95 px-4 py-2 backdrop-blur-md"
      >
        <div className="mx-auto grid max-w-md grid-cols-3 gap-1">
          {TABS.map((tab) => {
            const active = tab === activeTab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  triggerHaptic("light");
                  setActiveTab(tab);
                }}
                className={`rounded-[10px] py-2 text-[13px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-[var(--tg-button)]/12 text-[var(--tg-link)]"
                    : "text-[var(--tg-hint)]"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
export default App;
