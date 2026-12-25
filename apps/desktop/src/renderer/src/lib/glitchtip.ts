import { NOOP_GLITCHTIP_CLIENT } from '../../../shared/telemetry/glitchtip-core'

/** Toggle renderer telemetry delivery (no-op in this custom build). */
export const setRendererTelemetryEnabled = (_enabled: boolean): void => {
  // No-op
}

/** Sentry/GlitchTip crash reporting is intentionally disabled in this custom build. */
export const initGlitchTipRenderer = NOOP_GLITCHTIP_CLIENT.init
export const addRendererBreadcrumb = NOOP_GLITCHTIP_CLIENT.addBreadcrumb
export const captureRendererException = NOOP_GLITCHTIP_CLIENT.captureException
