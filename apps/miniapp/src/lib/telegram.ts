import {
  backButton,
  bindThemeParamsCssVars,
  bindViewportCssVars,
  hapticFeedback,
  init,
  mainButton,
  miniApp,
  openLink,
  openTelegramLink,
  retrieveLaunchParams,
  retrieveRawInitData,
  themeParams,
  viewport,
} from "@telegram-apps/sdk-react";
import { useEffect } from "react";

let initialized = false;
let telegramEnvDetected = false;

/** Initializes Telegram Mini App SDK safely (falls back cleanly when previewed outside Telegram). */
export function initTelegramMiniApp(): boolean {
  if (initialized) return telegramEnvDetected;
  initialized = true;
  try {
    init();
    if (miniApp.mountSync.isAvailable()) {
      miniApp.mountSync();
    }
    if (themeParams.mountSync.isAvailable()) {
      themeParams.mountSync();
      if (bindThemeParamsCssVars.isAvailable()) {
        bindThemeParamsCssVars();
      }
    }
    if (backButton.mount.isAvailable()) {
      backButton.mount();
    }
    if (mainButton.mount.isAvailable()) {
      mainButton.mount();
    }
    if (viewport.mount.isAvailable()) {
      void viewport.mount().then(() => {
        if (viewport.expand.isAvailable()) {
          viewport.expand();
        }
        if (bindViewportCssVars.isAvailable()) {
          bindViewportCssVars();
        }
      });
    }
    miniApp.ready();
    telegramEnvDetected = true;
    return true;
  } catch {
    telegramEnvDetected = false;
    return false;
  }
}

export function triggerHaptic(type: "light" | "medium" | "success" | "error" = "light") {
  try {
    if (type === "success" || type === "error") {
      if (hapticFeedback.notificationOccurred.isAvailable()) {
        hapticFeedback.notificationOccurred(type);
      }
      return;
    }
    if (hapticFeedback.impactOccurred.isAvailable()) {
      hapticFeedback.impactOccurred(type);
    }
  } catch {
    // Ignore outside Telegram client
  }
}

export function getTelegramRawInitData(): string | undefined {
  try {
    return retrieveRawInitData();
  } catch {
    return undefined;
  }
}

export interface DeepLinkTarget {
  proposalId?: string;
  projectId?: string;
}

export function getDeepLinkTarget(): DeepLinkTarget {
  const params = new URLSearchParams(window.location.search);
  const proposalQuery = params.get("proposal");
  const projectQuery = params.get("project");
  if (proposalQuery) return { proposalId: proposalQuery };
  if (projectQuery) return { projectId: projectQuery };

  try {
    const launch = retrieveLaunchParams() as { tgWebAppStartParam?: string };
    const startParam = launch.tgWebAppStartParam ?? "";
    if (startParam.startsWith("proposal_")) {
      return { proposalId: startParam.slice("proposal_".length) };
    }
    if (startParam.startsWith("project_")) {
      return { projectId: startParam.slice("project_".length) };
    }
  } catch {
    // Not in Telegram launch context
  }
  return {};
}

export function openExternalUrl(url: string) {
  try {
    if (openLink.isAvailable()) {
      openLink(url);
      return;
    }
  } catch {
    // Fallback below
  }
  window.open(url, "_blank", "noopener,noreferrer");
}

export function openTelegramChat(url: string) {
  try {
    if (openTelegramLink.isAvailable()) {
      openTelegramLink(url);
      return;
    }
  } catch {
    // Fallback below
  }
  window.open(url, "_blank", "noopener,noreferrer");
}

export function useTelegramBackButton(visible: boolean, onBack: () => void) {
  useEffect(() => {
    try {
      if (!backButton.isMounted()) return;
      if (visible) {
        backButton.show();
        const off = backButton.onClick(onBack);
        return () => {
          off();
          backButton.hide();
        };
      }
      backButton.hide();
    } catch {
      // Ignore outside Telegram
    }
    return undefined;
  }, [visible, onBack]);
}

export function useTelegramMainButton(options: {
  visible: boolean;
  text: string;
  loading?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  useEffect(() => {
    try {
      if (!mainButton.isMounted()) return;
      if (!options.visible) {
        mainButton.setParams({ isVisible: false });
        return;
      }

      mainButton.setParams({
        text: options.text,
        isVisible: true,
        isEnabled: !options.disabled && !options.loading,
        isLoaderVisible: Boolean(options.loading),
      });

      const off = mainButton.onClick(options.onClick);
      return () => {
        off();
        mainButton.setParams({ isVisible: false, isLoaderVisible: false });
      };
    } catch {
      // Ignore outside Telegram
    }
    return undefined;
  }, [options.visible, options.text, options.loading, options.disabled, options.onClick]);
}
