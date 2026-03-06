import type { AnalyticsEventName, AnalyticsEventPayload } from "@/lib/analytics/events";

const isAnalyticsEnabled =
  typeof process !== "undefined" &&
  process.env.NEXT_PUBLIC_ENABLE_ANALYTICS === "true";

function sanitizePayload(payload?: AnalyticsEventPayload): AnalyticsEventPayload {
  if (!payload) {
    return {};
  }

  const entries = Object.entries(payload).filter(([, value]) => {
    return (
      typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "boolean" ||
      value === null
    );
  });

  return Object.fromEntries(entries);
}

export function trackEvent(
  name: AnalyticsEventName,
  payload?: AnalyticsEventPayload
): void {
  if (!isAnalyticsEnabled) {
    return;
  }

  const safePayload = sanitizePayload(payload);

  try {
    console.info("[analytics]", name, safePayload);
  } catch {
    // Analytics must never break the main UX.
  }
}

