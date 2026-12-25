import { NOOP_GLITCHTIP_CLIENT } from '../../shared/telemetry/glitchtip-core'

/** Sentry/GlitchTip crash reporting is intentionally disabled in this custom build. */
export const initGlitchTipMain = NOOP_GLITCHTIP_CLIENT.init
export const addMainBreadcrumb = NOOP_GLITCHTIP_CLIENT.addBreadcrumb
export const captureMainException = NOOP_GLITCHTIP_CLIENT.captureException
export const captureMainMessage = NOOP_GLITCHTIP_CLIENT.captureMessage
