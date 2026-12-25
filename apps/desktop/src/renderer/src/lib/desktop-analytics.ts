/**
 * Google Analytics telemetry is intentionally disabled in this custom build.
 */
export async function syncDesktopAnalytics(
  _analyticsEnabled: boolean,
  _pathname: string
): Promise<void> {
  // No-op
}

/**
 * Analytics event tracking is intentionally disabled in this custom build.
 */
export function trackDesktopEvent(
  _eventName: string,
  _properties?: Record<string, unknown>
): boolean {
  return false
}
