import type { ProviderAdapter, TrackItem } from "@/lib/providers/types";

const YOUTUBE_BASE_URL = "https://www.googleapis.com/youtube/v3/videos";
const REQUEST_TIMEOUT_MS = 10_000;

export const youtubeProvider = {
  name: "youtube",
  label: "YouTube",
  description: "Most Popular - Music"
} as const;

export class ProviderRequestError extends Error {
  code: "RATE_LIMITED" | "UPSTREAM_TIMEOUT" | "UPSTREAM_ERROR";
  status: number;

  constructor(
    code: "RATE_LIMITED" | "UPSTREAM_TIMEOUT" | "UPSTREAM_ERROR",
    message: string,
    status: number
  ) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

type YouTubeVideoResponse = {
  items?: Array<{
    id?: string;
    snippet?: {
      title?: string;
      channelTitle?: string;
      publishedAt?: string;
      thumbnails?: {
        maxres?: { url?: string };
        standard?: { url?: string };
        high?: { url?: string };
        medium?: { url?: string };
        default?: { url?: string };
      };
    };
  }>;
  error?: {
    code?: number;
    message?: string;
    errors?: Array<{
      reason?: string;
      message?: string;
    }>;
  };
};

type YouTubeThumbnails = NonNullable<
  NonNullable<YouTubeVideoResponse["items"]>[number]["snippet"]
>["thumbnails"];

function pickArtworkUrl(
  thumbnails: YouTubeThumbnails
): string {
  return (
    thumbnails?.maxres?.url ??
    thumbnails?.standard?.url ??
    thumbnails?.high?.url ??
    thumbnails?.medium?.url ??
    thumbnails?.default?.url ??
    ""
  );
}

function toYear(publishedAt?: string): string | undefined {
  if (!publishedAt) {
    return undefined;
  }

  const date = new Date(publishedAt);
  return Number.isNaN(date.getTime()) ? undefined : String(date.getUTCFullYear());
}

function mapYouTubeItems(items: YouTubeVideoResponse["items"] = []): TrackItem[] {
  const normalizedItems: TrackItem[] = [];

  items.forEach((item, index) => {
    if (!item.id || !item.snippet?.title) {
      return;
    }

    normalizedItems.push({
      provider: "youtube",
      id: item.id,
      rank: index + 1,
      title: item.snippet.title,
      artist: item.snippet.channelTitle ?? "Unknown Artist",
      artworkUrl: pickArtworkUrl(item.snippet.thumbnails),
      openUrl: `https://www.youtube.com/watch?v=${item.id}`,
      preview: {
        type: "youtube_iframe",
        urlOrId: item.id
      },
      year: toYear(item.snippet.publishedAt)
    });
  });

  return normalizedItems;
}

function isRateLimitError(payload: YouTubeVideoResponse): boolean {
  const reasons = payload.error?.errors?.map((entry) => entry.reason ?? "") ?? [];
  return reasons.some((reason) =>
    ["quotaExceeded", "rateLimitExceeded", "userRateLimitExceeded"].includes(reason)
  );
}

async function fetchYouTubeTopItems(
  apiKey: string,
  countryCode: string,
  limit: number
): Promise<YouTubeVideoResponse> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const requestUrl = new URL(YOUTUBE_BASE_URL);
    requestUrl.searchParams.set("part", "snippet");
    requestUrl.searchParams.set("chart", "mostPopular");
    requestUrl.searchParams.set("regionCode", countryCode);
    requestUrl.searchParams.set("videoCategoryId", "10");
    requestUrl.searchParams.set("maxResults", String(limit));
    requestUrl.searchParams.set("key", apiKey);

    const response = await fetch(requestUrl, { signal: controller.signal });
    const payload = (await response.json()) as YouTubeVideoResponse;

    if (!response.ok) {
      if (response.status === 429 || isRateLimitError(payload)) {
        throw new ProviderRequestError(
          "RATE_LIMITED",
          "The provider is temporarily rate limited. Try again shortly.",
          429
        );
      }

      throw new ProviderRequestError(
        "UPSTREAM_ERROR",
        payload.error?.message ??
          "Unable to load trending items from the provider at the moment.",
        502
      );
    }

    return payload;
  } catch (error) {
    if (error instanceof ProviderRequestError) {
      throw error;
    }

    if (error instanceof Error && error.name === "AbortError") {
      throw new ProviderRequestError(
        "UPSTREAM_TIMEOUT",
        "The provider took too long to respond. Please retry.",
        504
      );
    }

    throw new ProviderRequestError(
      "UPSTREAM_ERROR",
      "Unable to load trending items from the provider at the moment.",
      502
    );
  } finally {
    clearTimeout(timeout);
  }
}

export function createYouTubeProviderAdapter(apiKey: string): ProviderAdapter {
  return {
    provider: youtubeProvider,
    async getTop(countryCode: string, limit: number): Promise<TrackItem[]> {
      const payload = await fetchYouTubeTopItems(apiKey, countryCode, limit);
      return mapYouTubeItems(payload.items);
    }
  };
}
