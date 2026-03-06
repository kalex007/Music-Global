export const RECENT_COUNTRIES_STORAGE_KEY = "music-global:recent-countries:v1";
export const RECENT_COUNTRIES_MAX = 5;

export type RecentCountryRecord = {
  code: string;
  lastSelectedAt: string;
};

function isRecentCountryRecord(value: unknown): value is RecentCountryRecord {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const record = value as Partial<RecentCountryRecord>;
  return typeof record.code === "string" && typeof record.lastSelectedAt === "string";
}

export function loadRecentCountries(): RecentCountryRecord[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(RECENT_COUNTRIES_STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .filter(isRecentCountryRecord)
      .sort(
        (a, b) =>
          new Date(b.lastSelectedAt).getTime() - new Date(a.lastSelectedAt).getTime()
      )
      .slice(0, RECENT_COUNTRIES_MAX);
  } catch {
    return [];
  }
}

export function saveRecentCountries(records: RecentCountryRecord[]): void {
  if (typeof window === "undefined") {
    return;
  }

  const trimmed = records
    .sort(
      (a, b) =>
        new Date(b.lastSelectedAt).getTime() - new Date(a.lastSelectedAt).getTime()
    )
    .slice(0, RECENT_COUNTRIES_MAX);

  window.localStorage.setItem(RECENT_COUNTRIES_STORAGE_KEY, JSON.stringify(trimmed));
}

export function pushRecentCountry(
  records: RecentCountryRecord[],
  code: string
): RecentCountryRecord[] {
  const filtered = records.filter((record) => record.code !== code);
  return [
    { code, lastSelectedAt: new Date().toISOString() },
    ...filtered
  ].slice(0, RECENT_COUNTRIES_MAX);
}

