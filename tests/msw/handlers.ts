import { http, HttpResponse } from "msw";

import { topItemsFixture } from "@/tests/fixtures/top-items";

export const handlers = [
  http.get("/api/top", ({ request }) => {
    const url = new URL(request.url);
    const country = (url.searchParams.get("country") ?? "").toUpperCase();

    if (!country) {
      return HttpResponse.json(
        {
          code: "INVALID_QUERY",
          message: "Invalid query parameters."
        },
        { status: 400 }
      );
    }

    return HttpResponse.json({
      ...topItemsFixture,
      meta: {
        ...topItemsFixture.meta,
        country
      }
    });
  })
];

