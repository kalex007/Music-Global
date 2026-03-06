# Music Global

Music Global is a responsive Next.js app for exploring country-based trending music items.
Flow: select a country -> load ranked results -> preview ~30s -> open externally -> save/share.

## Stack

- Next.js 16 (App Router)
- React 19
- TypeScript 5
- Tailwind CSS 4
- Zod validation
- Vitest + RTL + MSW
- Playwright smoke test

## Requirements

- Node.js `24.14.0`
- `pnpm` via Corepack

## Environment Variables

Create `.env.local`:

```bash
YOUTUBE_API_KEY=your_youtube_data_api_v3_key
NEXT_PUBLIC_ENABLE_ANALYTICS=false
```

- `YOUTUBE_API_KEY` is required for `/api/top`.
- `NEXT_PUBLIC_ENABLE_ANALYTICS=true` enables local analytics event logging.

## Install

```bash
corepack pnpm install
```

## Run

```bash
corepack pnpm dev
```

Open `http://localhost:3000`.

## Scripts

```bash
corepack pnpm lint
corepack pnpm test
corepack pnpm test:e2e
corepack pnpm build
corepack pnpm start
```

## API Contract

`GET /api/top?country=XX&limit=N`

- `country`: ISO alpha-2 country code
- `limit`: optional, clamped to `1..50` (default `25`)

Success response:

- `items`: normalized `TrackItem[]`
- `meta`: `{ country, limit, provider, sourceLabel }`

Error response:

- `{ code, message, details? }`

## Behavior Notes

- Current provider: YouTube Data API `videos.list` with `chart=mostPopular`, `regionCode`, `videoCategoryId=10`.
- Source is trending videos, not official track charts.
- `year` is best-effort and treated as video year when derived from `publishedAt`.
- Favorites are local-only (`localStorage`), no account or cloud sync.

## Testing Notes

- Unit tests cover:
  - provider normalization
  - route validation/clamping
  - cache behavior
- Component tests cover core results states.
- E2E smoke test mocks `/api/top` to avoid provider/quota flakiness in CI.

## Deployment

Recommended: Vercel (or any Node host supporting Next.js 16).

Minimum deployment checklist:

1. Set `YOUTUBE_API_KEY` in host environment settings.
2. Run `corepack pnpm build` successfully.
3. Validate happy path in production:
   - select country
   - results load
   - preview starts/stops
   - open link works
   - favorites persist locally

## Security and Privacy

- API key is server-side only.
- No authentication and no PII collection.
- External links open with `noopener noreferrer`.
- Analytics is optional and default-disabled.

