export type AnalyticsEventName =
  | "country_selected"
  | "results_loaded"
  | "preview_played"
  | "open_clicked"
  | "favorite_saved"
  | "favorite_removed"
  | "share_clicked";

export type AnalyticsEventPayload = Record<string, unknown>;

