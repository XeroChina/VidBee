import type { BrowserWindow } from 'electron'

/**
 * Google Analytics telemetry is intentionally disabled in this custom build.
 * Skipping transport installation also avoids spawning a hidden collector window.
 */
export function initializeDesktopAnalytics(
  _getMainWindow: () => BrowserWindow | null,
  _rendererEntry: string,
  _appVersion: string
): void {
  // No-op
}
