import { NextResponse } from "next/server";
import { z } from "zod";

import { createActiveProviderAdapter, getProviderSourceLabel } from "@/lib/providers";
import { getProviderCacheKey, TEN_MINUTES_MS, withTtlCache } from "@/lib/providers/cache";
import { ProviderRequestError } from "@/lib/providers/youtube";
import type { ApiError, TopItemsResponse } from "@/types/api";

const topQuerySchema = z.object({
  country: z.string().trim().regex(/^[A-Za-z]{2}$/),
  limit: z.coerce.number().int().optional()
});

function toApiErrorResponse(error: ApiError, status: number) {
  return NextResponse.json(error, { status });
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsedQuery = topQuerySchema.safeParse({
    country: url.searchParams.get("country"),
    limit: url.searchParams.get("limit") ?? undefined
  });

  if (!parsedQuery.success) {
    return toApiErrorResponse(
      {
        code: "INVALID_QUERY",
        message: "Invalid query parameters. Expected country=XX and optional limit=1..50."
      },
      400
    );
  }

  const country = parsedQuery.data.country.toUpperCase();
  const limit = Math.min(50, Math.max(1, parsedQuery.data.limit ?? 25));
  const apiKey = process.env.YOUTUBE_API_KEY;

  if (!apiKey) {
    return toApiErrorResponse(
      {
        code: "CONFIGURATION_ERROR",
        message: "Server configuration is incomplete. Missing provider credentials."
      },
      500
    );
  }

  try {
    const adapter = createActiveProviderAdapter(apiKey);
    const cacheKey = getProviderCacheKey(adapter.provider.name, country, limit);
    const items = await withTtlCache(cacheKey, TEN_MINUTES_MS, async () =>
      adapter.getTop(country, limit)
    );

    const response: TopItemsResponse = {
      items,
      meta: {
        country,
        limit,
        provider: adapter.provider.name,
        sourceLabel: getProviderSourceLabel(adapter.provider)
      }
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    if (error instanceof ProviderRequestError) {
      return toApiErrorResponse(
        {
          code: error.code,
          message: error.message
        },
        error.status
      );
    }

    console.error("Unhandled /api/top error", error);

    return toApiErrorResponse(
      {
        code: "UPSTREAM_ERROR",
        message: "Unable to load trending items right now. Please try again."
      },
      502
    );
  }
}

