# RFC-003 - Top Items API, YouTube Adapter, Validation, and Caching

## Summary

Implement the first production data path: validated `GET /api/top`, YouTube-backed provider integration, normalization into `TrackItem[]`, server-side caching, timeout handling, and quota-aware error translation.

## Features and Requirements Addressed

- F3 Backend endpoint to fetch top/trending list
- F12 Server-side caching and request throttling safeguards
- F27 YouTube provider integration
- F14 Server-side secret handling baseline
- F16 External request timeout behavior

## Implementation Order Role

- Builds on: RFC-001, RFC-002
- Future RFCs that build on this: RFC-004, RFC-005, RFC-008, RFC-010
- Complexity: High

## Technical Approach

### Architecture Diagram (Textual)

- `app/api/top/route.ts` validates input and orchestrates response assembly.
- `lib/providers/youtube.ts` performs official YouTube Data API calls.
- `lib/providers/cache.ts` provides TTL cache and optional in-flight dedupe.
- `lib/providers/index.ts` exposes the active adapter.

### Data Flow

1. Client requests `GET /api/top?country=XX&limit=N`.
2. Route handler validates query via Zod.
3. Route handler computes cache key `youtube:{country}:{limit}`.
4. On cache hit, normalized items are returned immediately.
5. On cache miss, route handler calls active provider adapter.
6. Adapter fetches YouTube `videos.list` with `chart=mostPopular`, `regionCode`, and `videoCategoryId=10`.
7. Adapter maps raw payload to `TrackItem[]`.
8. Route handler caches result for 10 minutes and returns JSON.

## API Contracts and Interfaces

### Endpoint

`GET /api/top?country=XX&limit=N`

### Request Validation

- `country`: required, ISO 3166-1 alpha-2 uppercase string
- `limit`: optional integer, default 25, clamp 1 to 50

### Success Response

```json
{
  "items": [
    {
      "provider": "youtube",
      "id": "abc123",
      "rank": 1,
      "title": "Song Title",
      "artist": "Artist Name",
      "artworkUrl": "https://...",
      "openUrl": "https://www.youtube.com/watch?v=abc123",
      "preview": { "type": "youtube_iframe", "urlOrId": "abc123" },
      "genre": null,
      "year": "2025"
    }
  ],
  "meta": {
    "country": "US",
    "limit": 25,
    "provider": "youtube",
    "sourceLabel": "YouTube Most Popular - Music"
  }
}
```

### Error Response

```json
{
  "code": "RATE_LIMITED",
  "message": "The provider is temporarily unavailable. Try again shortly."
}
```

Suggested error codes:

- `INVALID_QUERY`
- `CONFIGURATION_ERROR`
- `UPSTREAM_TIMEOUT`
- `RATE_LIMITED`
- `UPSTREAM_ERROR`

## Data Models and Storage

- In-memory TTL cache keyed by `{provider}:{country}:{limit}`.
- No database.
- Environment variable required: `YOUTUBE_API_KEY`.

## State Management

- Server-only cache state.
- Optional in-flight promise map to prevent cache stampede.

## Required File Structure

```text
app/api/top/route.ts
lib/providers/
  youtube.ts
  cache.ts
  index.ts
```

## Business Logic

Pseudocode:

```text
parse query with zod
if invalid -> 400 INVALID_QUERY
if missing api key -> 500 CONFIGURATION_ERROR
build cache key
if cached -> return cached payload
run provider request with timeout guard
map provider response to TrackItem[]
cache normalized payload for 10 minutes
return success payload
translate upstream quota/timeouts into stable error codes
```

## UI and UX Specifications

- Response `meta.sourceLabel` should support explicit source copy in the UI.
- Error messages should be human-readable and suitable for retry affordances.

## Error Handling

- 400 for invalid params.
- 429 for quota or rate-limit failures.
- 504 or mapped 500 for upstream timeout, depending on implementation preference.
- Never expose raw provider response bodies or API keys.

## Security, Accessibility, and Performance

- Secrets read only in route handlers or server modules.
- Timeout external requests at 10 seconds.
- Cache for 10 minutes to reduce quota burn and improve latency.
- Clamp limits aggressively.

## Rules.md Notes

- Implements the route-handler-only provider rule.
- Enforces Zod query validation and stable error shape.
- Satisfies the server-side secrets requirement and caching TTL requirement.

## Testing Strategy

- Unit tests for Zod validation and limit clamping.
- Unit tests for YouTube normalization.
- Unit tests for cache TTL and dedupe behavior.
- Mock all upstream responses; never hit YouTube in automated tests.

## Acceptance Criteria

- `GET /api/top` exists and validates `country` and `limit`.
- Invalid params return 400 with stable error payload.
- Successful requests return normalized `TrackItem[]` inside a stable response envelope.
- YouTube adapter uses region-specific most-popular music videos.
- Results are cached for 10 minutes using provider, country, and limit in the key.
- Quota and timeout failures are translated into user-safe error responses.
- API keys never appear in client bundles or responses.

## Risks and Edge Cases

- YouTube category 10 can still return non-track content. Mitigation: explicit source labeling.
- Serverless cache volatility. Mitigation: document limitation and keep interface swappable.
- Artist extraction is best-effort from channel metadata. Mitigation: document the fidelity limit.
