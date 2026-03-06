# RULES — Music Global (Portfolio Demo)

These rules guide **AI-assisted development** of Music Global to keep implementation consistent with the PRD and `features.md`.

## Project summary (from PRD/features)

- Responsive web app: **select a country → view ranked trending items → 30s preview → open externally → save/share**
- **No accounts**, favorites stored locally
- Default provider for V1: **YouTube Data API** (music category, region-based) with an adapter pattern

---

## Table of contents

1. [Technology stack](#technology-stack)
2. [Architecture & code organization](#architecture--code-organization)
3. [Naming conventions](#naming-conventions)
4. [Data handling & API rules](#data-handling--api-rules)
5. [UI/UX & responsive rules](#uiux--responsive-rules)
6. [Performance rules](#performance-rules)
7. [Security & privacy rules](#security--privacy-rules)
8. [Testing standards](#testing-standards)
9. [Error handling & logging](#error-handling--logging)
10. [Accessibility standards](#accessibility-standards)
11. [Documentation standards](#documentation-standards)
12. [Implementation priorities & phases](#implementation-priorities--phases)
13. [AI collaboration rules](#ai-collaboration-rules)

---

## Technology stack

### Core (required)

Use the **latest stable** versions listed below.

- **Node.js:** 24.14.0 (LTS)  
- **Next.js:** 16.1.6 (App Router)  
- **React / React DOM:** 19.2.4  
- **TypeScript:** 5.9.3  
- **Tailwind CSS:** 4.2.1  
- **Zod:** 4.3.6 (runtime validation)

### Testing (required)

- **Vitest:** 4.0.18  
- **React Testing Library:** 16.3.2  
- **MSW:** 2.12.10 (API mocking)
- **Playwright:** 1.58.2 (E2E smoke)

### Tooling (required)

- **ESLint:** 10.0.2 (use `eslint-config-next`)
- **Prettier:** 3.8.1

### UI helpers (optional)

- **shadcn/ui + Radix UI** (only if it speeds up delivery)
- **lucide-react** for icons

### Package manager

- Prefer **pnpm** (fast installs, deterministic lockfile). npm is acceptable if you must.

---

## Architecture & code organization

### Architectural principles

1. **Single source of truth:** UI state derives from URL (`?country=XX` and optional `&id=...`) + minimal local state.
2. **Provider Adapter pattern:** UI never depends on provider-specific response shapes.
3. **Server-side secrets:** API keys stay in Route Handlers only.
4. **Small, composable modules:** no “god components,” no multi-purpose utilities.

### Required folder structure (baseline)

```text
app/
  page.tsx
  api/
    top/
      route.ts
components/
  country-select/
  results/
  preview/
  favorites/
  shared/
lib/
  providers/
    types.ts
    index.ts
    youtube.ts
    cache.ts
  analytics/
    events.ts
    client.ts
  utils/
    country.ts
    clamp.ts
types/
tests/
  unit/
  components/
  fixtures/
  msw/
    handlers.ts
    server.ts
e2e/
  smoke.spec.ts
```

### Boundaries (non-negotiable)

- **Route Handlers** (`app/api/**`) do all provider calls and caching.
- **Client components** call `/api/top` and render UI; no direct calls to YouTube APIs from the browser.
- **Provider adapter** lives in `lib/providers/*` and returns a normalized `TrackItem[]`.

---

## Naming conventions

### Files & folders

- Folders: **kebab-case** (`country-select`, `now-playing`)
- Components: **PascalCase** file names for exported components (`CountrySelect.tsx`)
- Hooks: `useXyz.ts`
- Route handlers: `route.ts` (Next convention)

### Code

- Variables/functions: **camelCase**
- Types/interfaces: **PascalCase**
- Constants: **SCREAMING_SNAKE_CASE** only for true constants

---

## Data handling & API rules

### Public API contract

- Endpoint: `GET /api/top?country=XX&limit=N`
- `country`: ISO 3166-1 alpha-2, uppercase
- `limit`: integer, clamp to **1–50** (default 25)

### Validation rules (must)

- Validate all query params with **Zod**.
- If invalid:
  - return **400** with an error payload `{ code, message }`.

### Normalized model (must)

Use the PRD contract (keep stable):

```ts
export type TrackItem = {
  provider: 'youtube' | string
  id: string
  rank: number
  title: string
  artist: string
  artworkUrl: string
  openUrl: string
  preview: { type: 'youtube_iframe' | 'audio'; urlOrId: string }
  genre?: string
  year?: string
}
```

### Provider rules (YouTube V1)

- Query YouTube Data API **server-side**.
- Treat results as **videos** and label the source in UI.
- **Year/genre are best-effort**:
  - `year` may be derived from `publishedAt` only if UI copy clarifies it (e.g., “Video year”).

### Caching & quotas

- Implement **server-side caching** with TTL **10 minutes**.
- Cache key: `youtube:{country}:{limit}`
- If quota/rate limit errors occur:
  - return **429** with a friendly message
  - UI shows “Retry” and preserves selection

### Client fetch rules

- Use `fetch('/api/top?...')` with `AbortController` for in-flight cancellation.
- On country change while loading:
  - abort the old request
  - start the new request

---

## UI/UX & responsive rules

### Core UX rules

- The app must support the **happy path**:
  1) Landing → select country → list renders → preview → open → favorite/share

### Layout

- Mobile-first, responsive from **360px** up to wide desktop.
- Use consistent spacing scale and typography.

### Loading / empty / error states

- Always show a **skeleton** or loading indicator during fetch.
- Always show an **empty state** if no results.
- Always show an **error state** with:
  - human-friendly message
  - “Retry” button

### Deep link behavior

- `/?country=XX` loads results automatically.
- `/?country=XX&id=PROVIDER_ID` attempts to highlight/select the item if present.
- If the item is missing, do not crash; render the list.

---

## Performance rules

### Targets (from PRD)

- LCP goal: **≤ 2.5s** on mid-tier mobile
- Country-to-results median: **≤ 3.0s** (excluding external provider spikes)

### Implementation rules

- Limit list size to **25** by default (50 max).
- Use fixed dimensions for artwork to avoid layout shift.
- Prefer **Next/Image** for artwork when compatible.
- Avoid heavy client dependencies (no state-management frameworks unless justified).

---

## Security & privacy rules

### Secrets

- Never commit keys.
- Use `.env.local` for local development.
- Only read secrets in Route Handlers / server modules.

### Privacy

- No accounts and no PII collection.
- Favorites stored only in localStorage.
- Analytics is optional; if enabled, avoid IP/UA fingerprinting.

### External linking

- For all external links:
  - open in new tab
  - use `rel="noopener noreferrer"`

### Provider compliance

- Use only **official APIs/embeds**.
- Do not download or redistribute media.

---

## Testing standards

### Minimum bar (must)

- **Unit tests**: provider normalization + query validation + caching TTL behavior.
- **Component tests**: results list, loading state, error state.
- **E2E**: one Playwright smoke test:
  - load page → select country → results render → start preview → click open.

### Coverage expectations

- Target **≥ 70%** line coverage on `lib/` and core UI components.
- No PR merges with failing tests.

### Mocking rules

- Use **MSW** for integration-like tests.
- Never hit real YouTube APIs in CI tests.

---

## Error handling & logging

### Error shape

Standardize server error responses:

```ts
type ApiError = { code: string; message: string; details?: unknown }
```

### Rules

- No unhandled promise rejections.
- Do not leak secrets in logs.
- Use `console.error` for server errors only; avoid noisy client logs.

---

## Accessibility standards

### Musts

- Keyboard navigable country dropdown and controls.
- `aria-label` for icon-only buttons (play/pause/share/favorite).
- Visible focus states.
- Color contrast meets WCAG AA where practical.

### Media controls

- Play/pause must be reachable by keyboard.
- Only one preview plays at a time.

---

## Documentation standards

### README (must)

Include:

- What the app does
- Setup steps
- Env vars:
  - `YOUTUBE_API_KEY`
- Limitations (videos ≠ tracks; year is “video year”)
- Commands:
  - `pnpm dev`, `pnpm test`, `pnpm test:e2e`, `pnpm lint`

### Code comments

- Prefer self-documenting code.
- Comment only when:
  - explaining a non-obvious tradeoff
  - documenting provider quirks

---

## Implementation priorities & phases

### Phase 1 — Must-have MVP (weekend)

Implement in this order:

1. Country selection + URL state
2. `/api/top` route + validation + provider adapter
3. Results list + loading/error/empty states
4. 30s preview playback (single active)
5. Open-in-streaming
6. Favorites (localStorage)
7. Share (Web Share + clipboard fallback)
8. Tests + deployment + README

### Phase 2 — Should-haves (if time)

- Recent countries
- Search within results
- Now playing mini-bar
- “Use my country” shortcut

### Phase 3 — Could/Won’t (future)

- Map UI, compare countries, trend history, editorial collections
- Accounts/personalization/playlists writebacks (explicitly out of scope V1)

### Quality thresholds (must)

- No TODOs or placeholders in shipped code.
- No known critical bugs in the happy path.
- Deployed build with a working demo URL.

---

## AI collaboration rules

### How AI should work on this repo

1. **Follow PRD/features exactly.** If something conflicts, flag it before coding.
2. **Default to smallest viable change** that satisfies acceptance criteria.
3. **No speculative abstractions.** Only abstract after a second concrete use case.
4. **No TODOs.** If something can’t be done, propose an alternative implementation.
5. **Every feature PR includes tests** (unit/component/e2e as applicable).

### When to ask questions

Ask only when the answer changes architecture or scope, e.g.:

- Switching provider from YouTube to Apple Music
- Changing the definition of “top/trending” window
- Deciding whether to show “year” at all

### Definition of Done (use as checklist)

- Feature meets acceptance criteria
- Lint + tests pass
- UX includes loading/error/empty states
- Accessible controls
- README updated if behavior changes
