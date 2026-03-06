import { describe, expect, it, vi } from "vitest";

import { TEN_MINUTES_MS, getProviderCacheKey, withTtlCache } from "@/lib/providers/cache";

describe("provider cache", () => {
  it("creates stable provider cache keys", () => {
    expect(getProviderCacheKey("youtube", "US", 25)).toBe("youtube:US:25");
  });

  it("returns cached values inside ttl and avoids duplicate producer calls", async () => {
    const producer = vi.fn(async () => "value");
    const key = `cache-test-${Date.now()}`;

    const first = await withTtlCache(key, TEN_MINUTES_MS, producer);
    const second = await withTtlCache(key, TEN_MINUTES_MS, producer);

    expect(first).toBe("value");
    expect(second).toBe("value");
    expect(producer).toHaveBeenCalledTimes(1);
  });

  it("expires cached values after ttl", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-03-01T00:00:00.000Z"));
    const producer = vi.fn(async () => "first");
    const key = `cache-expire-${Date.now()}`;

    await withTtlCache(key, 10, producer);
    vi.setSystemTime(new Date("2026-03-01T00:00:00.020Z"));
    producer.mockResolvedValueOnce("second");

    const refreshed = await withTtlCache(key, 10, producer);
    expect(refreshed).toBe("second");
    expect(producer).toHaveBeenCalledTimes(2);

    vi.useRealTimers();
  });
});

