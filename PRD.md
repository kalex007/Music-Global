# PRD — Music Global (Portfolio Demo)

**Document status:** Implementation-ready for a weekend MVP
**Owner:** Product / Engineering (solo)
**Last updated:** 2026-03-03

---

## 1) Overview

**Music Global** is a responsive web app that helps people “travel via music” by selecting a country and instantly seeing that country’s **current top / trending music**, with a fast 30‑second preview loop and one-click outbound listening.

### Value proposition

- **Fast global discovery:** pick a country → see what’s hot.
- **Low friction:** **no accounts**; instant browsing.
- **Two core audiences:** casual fans (novelty) + DJs/producers (crate‑digging).

---

## 2) Problem Statement

Most streaming apps optimize for “more of what you already like” and often bias discovery toward your home region. Users who want **regional charts** or **what’s trending elsewhere** must hunt across multiple sources and can’t quickly sample.

Music Global solves this by:

- normalizing “top/trending by country” into one simple flow,
- supporting quick previewing,
- providing direct “open in streaming” links.

---

## 3) Goals, Objectives, and Non-Goals

### Goals (Weekend MVP)

1. **Country → results in seconds:** user can see a ranked list after a selection with minimal friction.
2. **Sampling loop:** preview → decide → open full track/video elsewhere.
3. **Portfolio quality:** clean UX, sane architecture, and deployable demo.

### Measurable objectives (targets)

- **Median country-to-results latency:** ≤ 3.0s (excluding external provider latency spikes)
- **Preview engagement:** ≥ 30% of sessions play at least 1 preview
- **Outbound click-through:** ≥ 10% of sessions click “Open in streaming”
- **Shares/session:** ≥ 0.05
- **Return rate (7-day):** ≥ 10% (if analytics enabled)

### Non-goals (V1)

- Accounts/authentication, cloud sync, personalization/recommendations
- Playlists creation inside external services
- Multi-country compare, historical charting, or trend timelines
- Monetization (ads/subscriptions) in V1

---

## 4) Scope

### In scope (V1)

- Country selection (dropdown; searchable optional)
- Fetch + display **ranked list** of top/trending items (top 25–50)
- Track item fields:
  - **Title, Artist, Artwork**
  - **30s preview** (video or audio)
  - **Open-in-streaming link**
  - **Genre + year:** **best-effort only** (display when available; otherwise show “—”)
- Favorites saved **locally** (no login)
- Share deep links (country view and optionally track)
- Basic analytics events (optional, privacy-conscious)

### Out of scope (V1) — explicit

- Interactive map selection (V2)
- Country comparisons (V2)
- Editorial playlists/collections (V2)
- Recommendation engine (V3)

---

## 5) Target Users / Personas

### Persona A — Casual Music Fan (“Explorer”)

- **Goal:** discover popular songs in different countries (novelty, vibe).
- **Behavior:** short sessions; mobile-first; shares finds.
- **Needs:** speed, simple UI, previews.

### Persona B — DJ / Producer (“Crate Digger”)

- **Goal:** find regional hits and inspiration quickly.
- **Behavior:** longer sessions; switches countries often; opens multiple items.
- **Needs:** fast previewing, easy outbound opens, favorites list.

---

## 6) Key User Journeys

### Journey 1 — Explore a new country

1. Land on homepage.
2. Select country (e.g., Japan).
3. See ranked list.
4. Play a 30s preview for 1–2 items.
5. Open one item externally.
6. Share the country link.

### Journey 2 — Crate-digging session

1. Select Brazil → preview 3–5 items.
2. Save 2 favorites.
3. Switch to Nigeria → repeat.
4. Open 3 items in new tabs.
5. Return later → revisit favorites.

---

## 7) Functional Requirements (MoSCoW + Acceptance Criteria)

### MUST (MVP / Weekend)

1. **Country selection**
   - Dropdown uses **ISO 3166-1 alpha‑2** country codes (e.g., US, JP).
   - **Acceptance:** selecting a country triggers a fetch; URL updates with `?country=XX`.

2. **Fetch ranked top/trending list**
   - Returns top **N** items (default N=25, max 50).
   - **Acceptance:** within 3s median after selection, list renders or shows an error state.

3. **Results list UI**
   - Each row shows: rank, artwork, title, artist.
   - **Acceptance:** renders 25 items without layout shift; skeleton/loading state shown.

4. **30-second preview playback**
   - One preview plays at a time; starting a new preview stops the previous.
   - Auto-stops at ~30s.
   - **Acceptance:** playback stops within 1s of the 30s mark (timer-based stop is acceptable).

5. **Open-in-streaming**
   - Opens provider destination in new tab (or native app if the browser handles it).
   - **Acceptance:** click logs an analytics event and navigates successfully.

6. **Favorites (local, no account)**
   - Save/unsave item; persists in localStorage.
   - **Acceptance:** after refresh, favorites remain; cap favorites at 200 and evict oldest on overflow.

7. **Share**
   - Uses Web Share API if available; otherwise copy-to-clipboard.
   - **Acceptance:** share includes a deep link containing country and (optionally) item id.

8. **Error & empty states**
   - Handles API failures/rate limits gracefully.
   - **Acceptance:** user sees a human-friendly error with “Retry”.

### SHOULD (If time permits)

1. **Search within results** (filter by title/artist).
2. **Recent countries** (last 5 selections).
3. **Now playing mini-bar** (current preview, stop button).
4. **Country auto-detect** (optional) with a “Use my country” shortcut.

### COULD (Later)

1. Interactive map selection.
2. Compare countries side-by-side.
3. Trend history (“last 7 days”).
4. Editorial collections and “try this next”.

### WON’T (V1)

- Accounts, personalization, paid features, playlist writebacks.

---

## 8) Data & Integrations

### 8.1 Provider strategy (critical decision)

**Requirement:** At least one provider must support:

- “Top/trending” by country (or a reasonable proxy)
- A preview mechanism (audio sample or embedded video)
- Outbound listening URL

**Architecture:** implement a **Provider Adapter** to allow swapping providers without changing UI.

### Provider Adapter

- `listCountries(): Country[]` *(optional; V1 can ship with a static ISO list)*
- `getTop(countryCode: string, limit: number): TrackItem[]`

### Normalized model

```ts
type TrackItem = {
  provider: "youtube" | "apple_music" | "deezer" | string
  id: string
  rank: number
  title: string
  artist: string
  artworkUrl: string
  openUrl: string
  preview: { type: "audio" | "youtube_iframe"; urlOrId: string }
  genre?: string
  year?: string
}
```

### 8.2 Recommended provider for V1 (fastest path)

#### Option A (Recommended for weekend): YouTube Data API (official)

- Use `videos.list` with `chart=mostPopular` + `regionCode` and set `videoCategoryId=10` (Music) to bias toward music content.
  Docs confirm `chart=mostPopular` usage and that `videoCategoryId` can be used with `chart`.
- Preview: embed via **YouTube IFrame API** and stop playback at 30s via `endSeconds` and/or a timer.
- Notes:
  - Results are **videos**, which we treat as “track items” for discovery.
  - `genre` may not be available; display “—”.
  - `year` can be derived from `publishedAt` (label as “Release year (video)”, not the song release year).

#### Option B (Higher fidelity “true tracks”): Apple Music API charts

- Apple Music provides a catalog charts endpoint by storefront.
- Track previews are supported via Apple Music API preview objects.
- Tradeoff: requires Apple developer credentials and token signing; might be heavier for a weekend.

**Decision for V1:** Use **Option A (YouTube Data API)** unless you already have Apple Music API credentials.

### 8.3 Country mapping

- Use ISO 3166-1 alpha‑2 codes in UI and pass directly to provider where supported (e.g., YouTube `regionCode` expects a two-letter region code).

### 8.4 Rate limiting & caching

- Implement server-side caching in the API route:
  - Key: `{provider}:{countryCode}:{limit}`
  - TTL: 10 minutes
  - Cache hit returns instantly to reduce quota usage.

---

## 9) Non-Functional Requirements

### Performance

- LCP ≤ 2.5s (goal) on mid-tier mobile
- 25-item list render < 200ms after data arrives
- Prefetch/cached responses for recently selected countries

### Reliability

- Clear retry path on provider errors
- Client request timeout: 10s
- Graceful handling of quota / rate limits (message + cool-down suggestion)

### Security & Privacy

- No login; no PII collection required
- Keep provider keys server-side (Next.js Route Handlers)
- Minimize analytics and avoid storing personal identifiers

### Accessibility

- Full keyboard navigation
- Proper aria labels for play/pause and share
- Visible focus states

---

## 10) Analytics (Optional for portfolio)

### Events

- `country_selected` { country }
- `results_loaded` { country, count, latency_ms }
- `preview_played` { provider, id }
- `open_clicked` { provider, id }
- `favorite_saved` / `favorite_removed`
- `share_clicked` { method }

### Tooling

- Option A: no external analytics (console/dev only)
- Option B: lightweight privacy-friendly analytics (e.g., Plausible) with IP anonymization

---

## 11) Technical Approach (Implementation Notes)

### Frontend

- Responsive layout with a single primary page (home).
- Render list with virtualization only if needed (likely not for 25–50 items).

### Backend (Next.js route handlers)

- `/api/top?country=XX&limit=25`
- Adapter normalizes provider data into `TrackItem[]`
- Server-side cache + error translation layer

---

## 12) Testing & Quality

### Minimum bar (MVP)

- Unit tests for provider normalization (given provider response → `TrackItem`)
- Component test for list rendering + empty/error states
- One Playwright smoke test:
  - load page → pick country → results render

### Definition of Done (V1)

- Deployed demo URL
- README with:
  - setup steps, env vars, known limitations
  - screenshots + short GIF
- No console errors in production
- Lighthouse run captured (optional)

---

## 13) Timeline (Weekend)

### Friday (1–2 hrs)

- Scaffold Next.js + Tailwind + linting
- Implement TrackItem types + provider adapter interface
- Country dropdown + URL state

### Saturday

- Implement `/api/top` with provider + caching
- Results list, loading/error states
- Preview playback (single active + 30s stop)
- Open-in-streaming

### Sunday

- Favorites (localStorage) + share deep links
- Add tests + MSW fixtures
- Polish UI + deploy (Vercel)
- Write README

---

## 14) Recommended Dev Setup (Optimized for Cursor AI)

### Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS (optionally shadcn/ui)
- Zod for runtime validation
- Vitest + Testing Library
- MSW for mocking provider responses
- Playwright (single smoke test)

### Repo structure

- `/app` (UI)
- `/app/api/top/route.ts` (server handler)
- `/lib/providers/*` (adapters)
- `/lib/cache/*` (simple TTL cache)
- `/tests` (unit + component)
- `/docs` (PRD + TDD)

---

## 15) Risks & Mitigations

1. **“Top tracks” fidelity using YouTube mostPopular**
   - Risk: results are videos, not official “YouTube Music charts”.
   - Mitigation: label the source clearly (“Trending on YouTube (Music category)”) and keep adapter swappable.

2. **Quota limits**
   - Mitigation: caching + limit N + backoff + friendly errors.

3. **Metadata gaps (genre/year)**
   - Mitigation: best-effort display; show “—” when unavailable.

4. **Policy / ToS compliance**
   - Mitigation: use official APIs (YouTube Data API + IFrame embed) and avoid downloading/derivative audio.

---

## 16) Open Questions / Decisions Log

1. Confirm V1 provider choice: YouTube vs Apple Music.
2. Define “top” window for V1: daily vs weekly (YouTube mostPopular is algorithmic).
3. Decide if year should be hidden unless provider offers a true track release date.
4. Confirm analytics approach for the deployed demo (none vs lightweight).

---

## 17) Reference Docs (for implementation)

- YouTube Data API: `videos.list` (chart `mostPopular`, `regionCode`, `videoCategoryId`)
- YouTube IFrame Player API: start/end seconds + programmatic stop
- Apple Music API: Catalog Charts endpoint (`/v1/catalog/{storefront}/charts`) + preview objects

(Keep links in the repo README for quick access.)
