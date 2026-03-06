import type { TrackItem } from "@/lib/providers/types";

export const FAVORITES_STORAGE_KEY = "music-global:favorites:v1";
export const FAVORITES_SCHEMA_VERSION = 1;
export const FAVORITES_MAX_ITEMS = 200;

export type FavoriteRecord = {
  key: string;
  provider: string;
  id: string;
  title: string;
  artist: string;
  artworkUrl: string;
  openUrl: string;
  preview: TrackItem["preview"];
  savedAt: string;
  schemaVersion: 1;
};

type FavoritesLoadResult = {
  records: FavoriteRecord[];
  recoveredFromCorruption: boolean;
};

function toFavoriteKey(provider: string, id: string): string {
  return `${provider}:${id}`;
}

function isFavoriteRecord(value: unknown): value is FavoriteRecord {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const record = value as Partial<FavoriteRecord>;
  return (
    typeof record.key === "string" &&
    typeof record.provider === "string" &&
    typeof record.id === "string" &&
    typeof record.title === "string" &&
    typeof record.artist === "string" &&
    typeof record.openUrl === "string" &&
    typeof record.savedAt === "string" &&
    record.schemaVersion === FAVORITES_SCHEMA_VERSION &&
    typeof record.preview?.type === "string" &&
    typeof record.preview?.urlOrId === "string"
  );
}

function sortNewestFirst(records: FavoriteRecord[]): FavoriteRecord[] {
  return [...records].sort(
    (a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime()
  );
}

export function loadFavoritesFromStorage(): FavoritesLoadResult {
  if (typeof window === "undefined") {
    return { records: [], recoveredFromCorruption: false };
  }

  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) {
      return { records: [], recoveredFromCorruption: false };
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error("Favorites payload is not an array.");
    }

    const validRecords = parsed.filter(isFavoriteRecord);
    const deduped = new Map<string, FavoriteRecord>();
    validRecords.forEach((record) => deduped.set(record.key, record));

    return {
      records: sortNewestFirst(Array.from(deduped.values())).slice(
        0,
        FAVORITES_MAX_ITEMS
      ),
      recoveredFromCorruption: false
    };
  } catch {
    window.localStorage.removeItem(FAVORITES_STORAGE_KEY);
    return { records: [], recoveredFromCorruption: true };
  }
}

export function saveFavoritesToStorage(records: FavoriteRecord[]): void {
  if (typeof window === "undefined") {
    return;
  }

  const trimmed = sortNewestFirst(records).slice(0, FAVORITES_MAX_ITEMS);
  window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(trimmed));
}

export function toFavoriteRecord(item: TrackItem, savedAt = new Date()): FavoriteRecord {
  return {
    key: toFavoriteKey(item.provider, item.id),
    provider: item.provider,
    id: item.id,
    title: item.title,
    artist: item.artist,
    artworkUrl: item.artworkUrl,
    openUrl: item.openUrl,
    preview: item.preview,
    savedAt: savedAt.toISOString(),
    schemaVersion: FAVORITES_SCHEMA_VERSION
  };
}

export function toggleFavoriteRecord(
  records: FavoriteRecord[],
  item: TrackItem
): { nextRecords: FavoriteRecord[]; isNowFavorite: boolean } {
  const key = toFavoriteKey(item.provider, item.id);
  const exists = records.some((record) => record.key === key);

  if (exists) {
    return {
      nextRecords: records.filter((record) => record.key !== key),
      isNowFavorite: false
    };
  }

  const nextRecords = [toFavoriteRecord(item), ...records];
  const uniqueByKey = new Map<string, FavoriteRecord>();
  nextRecords.forEach((record) => {
    if (!uniqueByKey.has(record.key)) {
      uniqueByKey.set(record.key, record);
    }
  });

  return {
    nextRecords: sortNewestFirst(Array.from(uniqueByKey.values())).slice(
      0,
      FAVORITES_MAX_ITEMS
    ),
    isNowFavorite: true
  };
}

export function removeFavoriteRecord(
  records: FavoriteRecord[],
  key: string
): FavoriteRecord[] {
  return records.filter((record) => record.key !== key);
}

export function isItemFavorited(records: FavoriteRecord[], item: TrackItem): boolean {
  const key = toFavoriteKey(item.provider, item.id);
  return records.some((record) => record.key === key);
}

