import { beforeEach, describe, expect, it, vi } from "vitest";

import fixture from "@/tests/fixtures/youtube-top-response.json";
import {
  createYouTubeProviderAdapter,
  ProviderRequestError
} from "@/lib/providers/youtube";

describe("youtube provider adapter", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("normalizes youtube payload into track items", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        status: 200,
        json: async () => fixture
      }))
    );

    const adapter = createYouTubeProviderAdapter("fake-key");
    const items = await adapter.getTop("US", 2);

    expect(items).toHaveLength(2);
    expect(items[0]).toMatchObject({
      provider: "youtube",
      id: "video123",
      rank: 1,
      title: "Song One",
      artist: "Artist One",
      openUrl: "https://www.youtube.com/watch?v=video123",
      preview: {
        type: "youtube_iframe",
        urlOrId: "video123"
      },
      year: "2025"
    });
  });

  it("maps quota/rate errors to a rate-limited provider error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: false,
        status: 429,
        json: async () => ({
          error: {
            errors: [{ reason: "quotaExceeded" }],
            message: "quota exceeded"
          }
        })
      }))
    );

    const adapter = createYouTubeProviderAdapter("fake-key");
    await expect(adapter.getTop("US", 2)).rejects.toBeInstanceOf(ProviderRequestError);
    await expect(adapter.getTop("US", 2)).rejects.toMatchObject({
      code: "RATE_LIMITED",
      status: 429
    });
  });
});

