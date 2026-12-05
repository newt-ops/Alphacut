import {
  bindThemeParamsCssVars,
  bindViewportCssVars,
  hapticFeedback,
  init,
  miniApp,
  retrieveRawInitData,
  themeParams,
  viewport,
} from "@telegram-apps/sdk-react";

let initialized = false;

/** Initializes Telegram Mini App SDK safely (falls back cleanly when previewed outside Telegram). */
export function initTelegramMiniApp(): boolean {
  if (initialized) return true;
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
    initialized = true;
    return true;
  } catch {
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
