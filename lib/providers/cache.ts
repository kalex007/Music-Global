type CacheEntry<T> = {
  value: T;
  expiresAt: number;
};

const cacheStore = new Map<string, CacheEntry<unknown>>();
const inFlightStore = new Map<string, Promise<unknown>>();

export const TEN_MINUTES_MS = 10 * 60 * 1000;

function isExpired(entry: CacheEntry<unknown>): boolean {
  return entry.expiresAt <= Date.now();
}

function getCachedValue<T>(key: string): T | undefined {
  const entry = cacheStore.get(key);
  if (!entry) {
    return undefined;
  }

  if (isExpired(entry)) {
    cacheStore.delete(key);
    return undefined;
  }

  return entry.value as T;
}

function setCachedValue<T>(key: string, value: T, ttlMs: number): void {
  cacheStore.set(key, {
    value,
    expiresAt: Date.now() + ttlMs
  });
}

export async function withTtlCache<T>(
  key: string,
  ttlMs: number,
  producer: () => Promise<T>
): Promise<T> {
  const cached = getCachedValue<T>(key);
  if (cached !== undefined) {
    return cached;
  }

  const inFlight = inFlightStore.get(key);
  if (inFlight) {
    return inFlight as Promise<T>;
  }

  const nextPromise = producer()
    .then((value) => {
      setCachedValue(key, value, ttlMs);
      return value;
    })
    .finally(() => {
      inFlightStore.delete(key);
    });

  inFlightStore.set(key, nextPromise);
  return nextPromise;
}

export function getProviderCacheKey(
  provider: string,
  countryCode: string,
  limit: number
): string {
  return `${provider}:${countryCode}:${limit}`;
}

