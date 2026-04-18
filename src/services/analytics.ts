export type AnalyticsEvent =
  | "run_started"
  | "run_ended"
  | "highest_tile_reached"
  | "combo_peak"
  | "continue_used"
  | "session_duration"
  | "reward_ad_claimed"
  | "restart_tapped";

export async function trackEvent(
  _event: AnalyticsEvent,
  _payload: Record<string, unknown> = {},
): Promise<void> {}
