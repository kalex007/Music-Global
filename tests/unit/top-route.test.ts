import { beforeEach, describe, expect, it, vi } from "vitest";

const getTopMock = vi.fn();
const createActiveProviderAdapterMock = vi.fn(() => ({
  provider: { name: "youtube", label: "YouTube", description: "Most Popular - Music" },
  getTop: getTopMock
}));
const getProviderSourceLabelMock = vi.fn(() => "YouTube - Most Popular - Music");
const withTtlCacheMock = vi.fn(async (_key: string, _ttl: number, fn: () => Promise<unknown>) =>
  fn()
);

vi.mock("@/lib/providers", () => ({
  createActiveProviderAdapter: createActiveProviderAdapterMock,
  getProviderSourceLabel: getProviderSourceLabelMock
}));

vi.mock("@/lib/providers/cache", () => ({
  TEN_MINUTES_MS: 600000,
  getProviderCacheKey: (provider: string, country: string, limit: number) =>
    `${provider}:${country}:${limit}`,
  withTtlCache: withTtlCacheMock
}));

describe("GET /api/top route", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    process.env.YOUTUBE_API_KEY = "test-key";
  });

  it("returns 400 for invalid query params", async () => {
    const { GET } = await import("@/app/api/top/route");

    const response = await GET(new Request("http://localhost/api/top?country=USA"));
    expect(response.status).toBe(400);
    const json = await response.json();
    expect(json).toMatchObject({
      code: "INVALID_QUERY"
    });
  });

  it("clamps limit to 50 and returns normalized response envelope", async () => {
    getTopMock.mockResolvedValueOnce([
      {
        provider: "youtube",
        id: "video123",
        rank: 1,
        title: "Song One",
        artist: "Artist One",
        artworkUrl: "https://example.com/art.jpg",
        openUrl: "https://www.youtube.com/watch?v=video123",
        preview: { type: "youtube_iframe", urlOrId: "video123" }
      }
    ]);

    const { GET } = await import("@/app/api/top/route");
    const response = await GET(new Request("http://localhost/api/top?country=us&limit=999"));

    expect(response.status).toBe(200);
    const json = await response.json();
    expect(createActiveProviderAdapterMock).toHaveBeenCalledWith("test-key");
    expect(getTopMock).toHaveBeenCalledWith("US", 50);
    expect(json.meta).toMatchObject({
      country: "US",
      limit: 50,
      provider: "youtube"
    });
  });
});

