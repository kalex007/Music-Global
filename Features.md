# Features — Music Global (Portfolio Demo)

## Product overview

Music Global is a responsive web app that lets users select a country to discover that region’s current top/trending music items, quickly preview (~30 seconds), save favorites locally (no accounts), and open/share items via deep links.

## Table of contents

- [Discovery & Navigation](#discovery--navigation)
- [Results & Browsing UI](#results--browsing-ui)
- [Preview Playback](#preview-playback)
- [Favorites & Sharing](#favorites--sharing)
- [Data & Integrations](#data--integrations)
- [Analytics & Telemetry](#analytics--telemetry)
- [Quality, Reliability & Accessibility](#quality-reliability--accessibility)
- [Testing, Deployment & Documentation](#testing-deployment--documentation)
- [Future Roadmap (Out of Scope)](#future-roadmap-out-of-scope)

## Summary

### Feature counts by priority (MoSCoW)

| Priority | Count |
| --- | ---: |
| Must | 22 |
| Should | 5 |
| Could | 5 |
| Won't | 4 |

### Feature counts by category

| Category | Count |
| --- | ---: |
| [Discovery & Navigation](#discovery--navigation) | 4 |
| [Results & Browsing UI](#results--browsing-ui) | 5 |
| [Preview Playback](#preview-playback) | 2 |
| [Favorites & Sharing](#favorites--sharing) | 2 |
| [Data & Integrations](#data--integrations) | 5 |
| [Analytics & Telemetry](#analytics--telemetry) | 1 |
| [Quality, Reliability & Accessibility](#quality-reliability--accessibility) | 4 |
| [Testing, Deployment & Documentation](#testing-deployment--documentation) | 5 |
| [Future Roadmap (Out of Scope)](#future-roadmap-out-of-scope) | 8 |

---

## Discovery & Navigation

### Must — Discovery & Navigation

#### F1 — Country selection (ISO codes) + URL state

    - **Priority (MoSCoW):** Must
    - **Complexity:** Low
    - **Dependencies:** F3 | Personas: Explorer, Crate Digger

    **Description**  
    User selects a country via dropdown (ISO 3166-1 alpha-2). Selection triggers fetch and updates the URL so the view is linkable and restorable on reload.

    **Acceptance criteria**
    - Dropdown lists countries with ISO alpha‑2 codes (e.g., US, JP).

- Selecting a country triggers a fetch for top items for that country.
- URL updates to include `?country=XX`.
- On page load with `?country=XX`, the UI preselects that country and auto-loads results.

    **Technical considerations / constraints**
  - Use a static ISO country list for MVP; optionally add searchable dropdown later.

    **Edge cases**
  - Invalid or missing `country` query param → default state (no results) with prompt to select a country.

#### F2 — Deep links for country and item views

    - **Priority (MoSCoW):** Must
    - **Complexity:** Low
    - **Dependencies:** F1, F3, F5 | Personas: Explorer, Crate Digger

    **Description**  
    Support shareable deep links for a country view and (optionally) a selected item within that country.

    **Acceptance criteria**
    - Country deep link format: `/?country=XX` loads results automatically.

- Optional item deep link: `/?country=XX&id=PROVIDER_ID` highlights/selects item when present.
- If `id` is unknown/not in current results, app loads country results and does not crash.

    **Technical considerations / constraints**
  - Persist selection in URL; maintain client state from URL on initial render.

    **Edge cases**
  - User changes country after loading an item deep link → clear selected item state.

### Should — Discovery & Navigation

#### F23 — Recent countries (last 5 selections)

    - **Priority (MoSCoW):** Should
    - **Complexity:** Low
    - **Dependencies:** F1 | Personas: Crate Digger

    **Description**  
    Show a quick-access list of the last 5 selected countries.

    **Acceptance criteria**
    - Recent countries list updates on each selection.

- Persists in localStorage and restores on reload.
- Clicking a recent country loads results as if selected from dropdown.

    **Technical considerations / constraints**
  - Store ISO codes only; derive display name from country list.

    **Edge cases**
  - Country removed from list → ignore invalid entry.

#### F25 — Country auto-detect + 'Use my country' shortcut

    - **Priority (MoSCoW):** Should
    - **Complexity:** Low
    - **Dependencies:** F1 | Personas: Explorer

    **Description**  
    Offer a one-click shortcut to load results for the user's detected country (best effort).

    **Acceptance criteria**
    - App can suggest a default country (e.g., via browser locale).

- User can click 'Use my country' to load results.
- User can dismiss/override suggestion.

    **Technical considerations / constraints**
  - Prefer browser locale (not precise geolocation) to avoid privacy concerns.

    **Edge cases**
  - Locale not mappable to ISO country → do nothing, no errors.

---

## Results & Browsing UI

### Must — Results & Browsing UI

#### F5 — Results list UI (ranked list) with loading stability

    - **Priority (MoSCoW):** Must
    - **Complexity:** Low
    - **Dependencies:** F1, F3 | Personas: Explorer, Crate Digger

    **Description**  
    Render a ranked list of items showing rank, artwork, title, and artist, with skeleton/loading state and minimal layout shift.

    **Acceptance criteria**
    - After a successful fetch, list renders at least 25 items (or fewer if provider returns fewer) with rank numbers.

- While loading, a skeleton UI is shown (no blank screen).
- Artwork uses fixed dimensions to prevent layout shift.
- Empty state shown when no items are available.

    **Technical considerations / constraints**
  - Use virtualization only if needed; likely not required for 25–50 items.

    **Edge cases**
  - Slow network → loading state persists; user can change country mid-load without broken UI.

#### F6 — Display extended metadata (genre/year) when available

    - **Priority (MoSCoW):** Must
    - **Complexity:** Low
    - **Dependencies:** F4, F5 | Personas: Explorer, Crate Digger

    **Description**  
    Display genre and year fields on each item on a best-effort basis; show placeholders when not provided by the provider.

    **Acceptance criteria**
    - If genre/year exist in `TrackItem`, they are displayed consistently on the item row or details panel.

- If absent, UI displays `—` (or hides label) without breaking layout.

    **Technical considerations / constraints**
  - Avoid mislabeling: if year is derived from a video publish date, label accordingly in UI copy.

    **Edge cases**
  - Provider returns inconsistent genre taxonomy → treat as display-only string, no filtering in MVP.

#### F8 — Open-in-streaming link

    - **Priority (MoSCoW):** Must
    - **Complexity:** Low
    - **Dependencies:** F4, F21 | Personas: Explorer, Crate Digger

    **Description**  
    Provide an outbound link to listen/watch the item on the provider destination (new tab) and optionally open the native app when supported.

    **Acceptance criteria**
    - Each item has an 'Open' action that opens `openUrl` in a new tab.

- Link works on desktop and mobile (browser may route to native app).
- Click is captured for analytics when enabled.

    **Technical considerations / constraints**
  - Use `rel=noopener noreferrer` for security.

    **Edge cases**
  - Popup blockers if implemented as non-user-initiated action → ensure it is a direct click handler.

#### F13 — Source labeling (what the list represents)

    - **Priority (MoSCoW):** Must
    - **Complexity:** Low
    - **Dependencies:** F4, F3 | Personas: Explorer, Crate Digger

    **Description**  
    Clearly label the data source and meaning of 'top/trending' in the UI to prevent confusion (e.g., videos vs tracks).

    **Acceptance criteria**
    - UI displays a small label such as 'Source: YouTube (Most Popular • Music)' or equivalent for the chosen provider.

- If provider is swapped, label updates accordingly.
- If data is a proxy (videos), label avoids claiming 'official chart tracks'.

    **Technical considerations / constraints**
  - Treat as UX/copy requirement; do not hardcode provider name in multiple places.

    **Edge cases**
  - Multiple providers in future → show provider badge per item as well as page-level label.

### Should — Results & Browsing UI

#### F22 — Search within results (client-side filtering)

    - **Priority (MoSCoW):** Should
    - **Complexity:** Low
    - **Dependencies:** F5 | Personas: Crate Digger, Explorer

    **Description**  
    Allow filtering the currently loaded list by title or artist.

    **Acceptance criteria**
    - Typing in search input filters results by title/artist (case-insensitive).

- Filter is applied client-side without new network requests.
- Clear button restores full list.

    **Technical considerations / constraints**
  - Debounce input (e.g., 150–300ms) to keep UI snappy.

    **Edge cases**
  - No matches → show 'No results' state with option to clear search.

---

## Preview Playback

### Must — Preview Playback

#### F7 — 30-second preview playback (single active)

    - **Priority (MoSCoW):** Must
    - **Complexity:** Medium
    - **Dependencies:** F4, F5 | Personas: Explorer, Crate Digger

    **Description**  
    Allow users to preview an item for ~30 seconds. Only one preview can play at a time; starting another stops the current preview.

    **Acceptance criteria**
    - Clicking Preview starts playback for the selected item.

- Starting a new preview stops any currently playing preview immediately.
- Preview auto-stops at ~30 seconds (within 1 second tolerance).
- User can manually stop playback.

    **Technical considerations / constraints**
  - If using YouTube, use IFrame Player API and stop via timer/endSeconds control.

    **Edge cases**
  - Autoplay restrictions on mobile → require user gesture; show fallback message if playback blocked.
- Switching countries stops preview and resets playback state.

### Should — Preview Playback

#### F24 — Now playing mini-bar (current preview + stop)

    - **Priority (MoSCoW):** Should
    - **Complexity:** Medium
    - **Dependencies:** F7 | Personas: Crate Digger, Explorer

    **Description**  
    Display a mini player/now-playing bar showing the current preview item with stop control.

    **Acceptance criteria**
    - When preview is playing, mini-bar shows item title/artist and a Stop button.

- Stop immediately halts playback and clears mini-bar.

    **Technical considerations / constraints**
  - Centralize playback state in a store/context.

    **Edge cases**
  - Changing country stops playback and hides mini-bar.

---

## Favorites & Sharing

### Must — Favorites & Sharing

#### F9 — Favorites (localStorage) + Favorites view

    - **Priority (MoSCoW):** Must
    - **Complexity:** Medium
    - **Dependencies:** F4, F5, F2 | Personas: Crate Digger, Explorer

    **Description**  
    Allow saving/unsaving items to a local favorites list without accounts, persisted via localStorage.

    **Acceptance criteria**
    - User can toggle favorite on any item (save/unsave).

- Favorites persist after page refresh and browser restart.
- Favorites list is viewable (e.g., a Favorites tab/section) and can open/preview items.
- Cap favorites at 200; on overflow, evict oldest entries.

    **Technical considerations / constraints**
  - Store minimal item payload; consider schema versioning for localStorage.

    **Edge cases**
  - Corrupted localStorage → recover gracefully by resetting favorites with a notice.
- Duplicate items across countries → key by `provider:id`.

#### F10 — Share (Web Share API with clipboard fallback)

    - **Priority (MoSCoW):** Must
    - **Complexity:** Low
    - **Dependencies:** F2 | Personas: Explorer

    **Description**  
    Enable sharing deep links via the Web Share API where available; otherwise provide copy-to-clipboard.

    **Acceptance criteria**
    - Share action produces a URL containing at least `country` (and optionally `id`).

- On supported devices, Web Share opens native share sheet.
- On unsupported devices, URL is copied to clipboard with a success toast.

    **Technical considerations / constraints**
  - Use `navigator.share` then fallback to `navigator.clipboard.writeText`.

    **Edge cases**
  - Clipboard permissions denied → show manual copy UI.

---

## Data & Integrations

### Must — Data & Integrations

#### F3 — Backend endpoint to fetch top/trending list

    - **Priority (MoSCoW):** Must
    - **Complexity:** Medium
    - **Dependencies:** F4, F11 | Personas: Explorer, Crate Digger

    **Description**  
    Provide an API endpoint that returns a normalized ranked list of top/trending items for a given country and limit.

    **Acceptance criteria**
    - Endpoint exists: `/api/top?country=XX&limit=25` (default 25, max 50).

- Returns JSON array of normalized items including: rank, title, artist, artworkUrl, openUrl, preview reference, optional genre/year.
- If upstream provider fails, endpoint returns a clear error response with a stable shape (e.g., `{error:{code,message}}`).

    **Technical considerations / constraints**
  - Keep provider API keys server-side; never expose keys to client.
- Validate query params (country, limit) and clamp limit.

    **Edge cases**
  - Provider rate limit/quota exceeded → return 429-like error with actionable message.
- Timeouts → return error with retry suggestion.

#### F4 — Provider Adapter + normalized TrackItem model

    - **Priority (MoSCoW):** Must
    - **Complexity:** Medium
    - **Dependencies:** None | Personas: Explorer, Crate Digger

    **Description**  
    Abstract provider-specific APIs behind a Provider Adapter contract to normalize output and allow swapping providers without UI rewrites.

    **Acceptance criteria**
    - A `ProviderAdapter` interface exists with `getTop(countryCode, limit)` returning `TrackItem[]`.

- `TrackItem` includes provider, id, rank, title, artist, artworkUrl, openUrl, preview descriptor, optional genre/year.
- UI consumes only `TrackItem` and is provider-agnostic.

    **Technical considerations / constraints**
  - Implement at least one adapter for V1; keep model minimal and stable.

    **Edge cases**
  - Missing metadata fields from provider → map to undefined and display placeholder in UI.

#### F12 — Server-side caching (10-minute TTL) + request throttling

    - **Priority (MoSCoW):** Must
    - **Complexity:** Medium
    - **Dependencies:** F3 | Personas: Explorer, Crate Digger

    **Description**  
    Cache provider responses on the server to reduce quota usage and improve responsiveness; guard against abusive request patterns.

    **Acceptance criteria**
    - Cache key includes provider, country, and limit.

- TTL is 10 minutes.
- Repeated requests within TTL return cached results.
- Server clamps limit and rejects invalid parameters.

    **Technical considerations / constraints**
  - In-memory cache is acceptable for a demo; note limitations on serverless cold starts.

    **Edge cases**
  - Cache stampede on cold start → add simple in-flight request dedupe if time permits.

#### F27 — YouTube provider integration (Most Popular • Music by region)

    - **Priority (MoSCoW):** Must
    - **Complexity:** High
    - **Dependencies:** F4, F3 | Personas: Explorer, Crate Digger

    **Description**  
    Implement a YouTube adapter using YouTube Data API to fetch region-based most popular items filtered to Music category as a proxy for trending tracks.

    **Acceptance criteria**
    - Adapter calls YouTube API with regionCode=country and videoCategoryId=10 (Music) and returns normalized TrackItems.

- Each item includes title, channel/artist mapping (best effort), thumbnail as artwork, watch URL as openUrl, and preview reference for embed.
- Handles API errors and quota errors gracefully.

    **Technical considerations / constraints**
  - Requires YouTube Data API key; comply with ToS; treat output as videos not official 'tracks'.

    **Edge cases**
  - Non-music content appears despite category filter → acceptable; label source and allow user to open externally.

### Could — Data & Integrations

#### F28 — Apple Music charts integration (true tracks)

    - **Priority (MoSCoW):** Could
    - **Complexity:** High
    - **Dependencies:** F4, F3 | Personas: Explorer, Crate Digger

    **Description**  
    Optional adapter using Apple Music API charts for true track charts with previews.

    **Acceptance criteria**
    - Adapter supports storefront mapping and returns TrackItems with audio previews when available.

- Authentication/token signing is handled server-side.
- Feature can be toggled via configuration.

    **Technical considerations / constraints**
  - Requires Apple developer credentials and JWT signing; more setup than a weekend MVP.

    **Edge cases**
  - Storefront not available for a country → fallback to default storefront or show message.

---

## Analytics & Telemetry

### Should — Analytics & Telemetry

#### F26 — Analytics event tracking (privacy-conscious)

    - **Priority (MoSCoW):** Should
    - **Complexity:** Medium
    - **Dependencies:** F1, F3, F7, F8, F9, F10

    **Description**  
    Capture key events to measure engagement and validate the portfolio demo, without collecting PII.

    **Acceptance criteria**
    - Events recorded: country_selected, results_loaded (with latency), preview_played, open_clicked, favorite_saved/removed, share_clicked.

- Analytics can be disabled via configuration.
- No persistent user identifiers are required for MVP.

    **Technical considerations / constraints**
  - Use a lightweight analytics tool or simple server-side logging; ensure opt-out.

    **Edge cases**
  - Ad blockers may block analytics scripts → app still works without errors.

---

## Quality, Reliability & Accessibility

### Must — Quality, Reliability & Accessibility

#### F11 — Error, empty, and retry states (quota-aware)

    - **Priority (MoSCoW):** Must
    - **Complexity:** Low
    - **Dependencies:** F3 | Personas: Explorer, Crate Digger

    **Description**  
    Provide clear user-facing states for empty results, provider errors, rate limits, and timeouts, including a Retry action.

    **Acceptance criteria**
    - Empty results show a friendly message (no crash).

- Errors show a human-friendly message and a Retry button.
- Rate limit/quota errors show a specific message and suggest trying later.

    **Technical considerations / constraints**
  - Standardize error object from API route to simplify UI handling.

    **Edge cases**
  - User retries rapidly → throttle retries client-side (e.g., disable for 1–2s).

#### F14 — Security & privacy baseline (no PII, server-side keys)

    - **Priority (MoSCoW):** Must
    - **Complexity:** Low
    - **Dependencies:** F3

    **Description**  
    Ensure API keys remain server-side, no accounts, and no collection of personally identifiable information for the demo.

    **Acceptance criteria**
    - Provider keys are stored in environment variables and used only in server routes.

- No authentication flow exists in V1.
- No PII fields are stored in app state or analytics by default.

    **Technical considerations / constraints**
  - If analytics enabled, ensure IP anonymization or a privacy-friendly tool and avoid user identifiers.

    **Edge cases**
  - Accidental logging of full provider responses in client console → avoid or strip in production builds.

#### F15 — Accessibility: keyboard navigation + ARIA for controls

    - **Priority (MoSCoW):** Must
    - **Complexity:** Low
    - **Dependencies:** F5, F7, F9, F10

    **Description**  
    Ensure basic accessibility: keyboard support and ARIA labeling for interactive controls (play/stop/share/favorite).

    **Acceptance criteria**
    - All interactive elements are reachable via keyboard (Tab/Shift+Tab).

- Play/stop/share/favorite buttons have aria-labels.
- Focus states are visible.

    **Technical considerations / constraints**
  - Test with keyboard-only navigation at minimum.

    **Edge cases**
  - Embedded players (e.g., YouTube iframe) may trap focus → ensure focus management around embed container.

#### F16 — Performance targets: responsive UX + timeouts

    - **Priority (MoSCoW):** Must
    - **Complexity:** Medium
    - **Dependencies:** F3, F5, F11

    **Description**  
    Meet basic performance and responsiveness targets and enforce timeouts for external provider calls.

    **Acceptance criteria**
    - Client request timeout is set to 10 seconds; errors show retry UI.

- List of 25 items renders within 200ms after data is available (target).
- App remains usable on mobile and desktop.

    **Technical considerations / constraints**
  - Use AbortController for fetch cancelation; cancel in-flight request when country changes.

    **Edge cases**
  - User rapidly changes countries → only latest request should win; previous requests canceled/ignored.

---

## Testing, Deployment & Documentation

### Must — Testing, Deployment & Documentation

#### F17 — Deployment-ready demo (public URL) with env-based configuration

    - **Priority (MoSCoW):** Must
    - **Complexity:** Low
    - **Dependencies:** F3

    **Description**  
    Deploy the app as a publicly accessible portfolio demo with environment variable configuration for provider credentials.

    **Acceptance criteria**
    - Production build is deployed to a public URL.

- Provider keys are configured via environment variables in hosting platform settings.
- App functions end-to-end in production with at least one country selection.

    **Technical considerations / constraints**
  - Vercel is a common choice for Next.js; alternative host acceptable.

    **Edge cases**
  - Missing env var → app shows clear configuration error (not a crash).

#### F18 — README documentation (setup, env vars, limitations)

    - **Priority (MoSCoW):** Must
    - **Complexity:** Low
    - **Dependencies:** F17

    **Description**  
    Provide project documentation for reviewers and future contributors, including setup instructions and known limitations.

    **Acceptance criteria**
    - README includes local setup steps, required env vars, and how to run tests.

- README lists provider choice and what 'top/trending' means.
- README lists known limitations (e.g., metadata gaps, quota constraints).

    **Technical considerations / constraints**
  - Include screenshots/GIF optional.

    **Edge cases**
  - None

#### F19 — Automated tests: provider normalization unit tests

    - **Priority (MoSCoW):** Must
    - **Complexity:** Medium
    - **Dependencies:** F4

    **Description**  
    Add unit tests covering provider adapter normalization logic to ensure stable TrackItem output.

    **Acceptance criteria**
    - Unit tests cover mapping of provider response → TrackItem shape.

- Tests include missing field scenarios (no genre/year/artwork).
- Tests run in CI/local with one command.

    **Technical considerations / constraints**
  - Use Vitest; include fixtures for provider responses.

    **Edge cases**
  - Provider response schema changes → tests fail fast and highlight mapping updates.

#### F20 — Component tests: list rendering + empty/error states

    - **Priority (MoSCoW):** Must
    - **Complexity:** Medium
    - **Dependencies:** F5, F11

    **Description**  
    Add UI tests to validate list rendering and states (loading/empty/error) behave correctly.

    **Acceptance criteria**
    - Component tests render list with sample data and assert key fields.

- Tests cover loading skeleton and error state with retry button.
- Tests run locally in under 1–2 minutes (target).

    **Technical considerations / constraints**
  - React Testing Library + MSW for mocked network.

    **Edge cases**
  - Flaky tests due to timers (preview) → mock timers appropriately.

#### F21 — Playwright smoke test: select country → results load

    - **Priority (MoSCoW):** Must
    - **Complexity:** Medium
    - **Dependencies:** F1, F3, F5

    **Description**  
    Add at least one end-to-end smoke test validating the core happy path.

    **Acceptance criteria**
    - Smoke test opens homepage, selects a country, and verifies results appear.

- Test runs against mocked data or a stable test mode to avoid provider flakiness.

    **Technical considerations / constraints**
  - Consider a `NEXT_PUBLIC_DEMO_MODE` that uses fixtures for deterministic e2e tests.

    **Edge cases**
  - Provider flakiness/quota → prefer fixture mode for CI stability.

---

## Future Roadmap (Out of Scope)

### Could — Future Roadmap

#### F29 — Interactive map country selection

    - **Priority (MoSCoW):** Could
    - **Complexity:** High
    - **Dependencies:** F1 | Personas: Explorer

    **Description**  
    Select country via clickable world map instead of dropdown.

    **Acceptance criteria**
    - User can click a country to select it and load results.

- Map provides hover/tooltip and keyboard alternative (or keep dropdown as fallback).

    **Technical considerations / constraints**
  - SVG map and country code mapping required.

    **Edge cases**
  - Small countries hard to click on mobile → zoom or fallback to dropdown.

#### F30 — Compare two countries side-by-side

    - **Priority (MoSCoW):** Could
    - **Complexity:** High
    - **Dependencies:** F3, F7 | Personas: Crate Digger

    **Description**  
    Allow selecting two countries and viewing their lists side-by-side for quick comparison.

    **Acceptance criteria**
    - User can add a second country and see two lists.

- Independent preview controls per list; still enforce single global playback.

    **Technical considerations / constraints**
  - UI complexity and increased API calls; caching becomes more important.

    **Edge cases**
  - Both lists loading; handle partial failures gracefully.

#### F31 — Trend history (e.g., last 7 days)

    - **Priority (MoSCoW):** Could
    - **Complexity:** High
    - **Dependencies:** F3 | Personas: Crate Digger, Explorer

    **Description**  
    Show how top items changed over time for a country.

    **Acceptance criteria**
    - User can select a time range and see changes in rank or items.

- UI indicates data source and limitations.

    **Technical considerations / constraints**
  - Requires provider support for historical charts or internal data storage.

    **Edge cases**
  - Sparse data → show 'insufficient history' message.

#### F32 — Editorial collections + 'Try this next' recommendations

    - **Priority (MoSCoW):** Could
    - **Complexity:** Medium
    - **Dependencies:** F5 | Personas: Explorer

    **Description**  
    Curated collections and lightweight next suggestions to guide exploration.

    **Acceptance criteria**
    - User can browse collections; selecting one loads a curated set.

- Try-this-next suggests another country or related items.

    **Technical considerations / constraints**
- Can be static JSON for early versions.

    **Edge cases**
- None

### Won't — Future Roadmap

#### F33 — User accounts and authentication

- **Priority (MoSCoW):** Won't
- **Complexity:** High
- **Dependencies:** None

##### Description (F33)

Sign-up/login and cross-device sync are out of scope for V1.

##### Acceptance criteria (F33)

- Not implemented in V1.

##### Technical considerations / constraints (F33)

- Would require auth provider and user data storage.

##### Edge cases (F33)

- None

#### F34 — Personalized recommendations

- **Priority (MoSCoW):** Won't
- **Complexity:** High
- **Dependencies:** None

##### Description (F34)

Personalization and recommendation engine are out of scope for V1.

##### Acceptance criteria (F34)

- Not implemented in V1.

##### Technical considerations / constraints (F34)

- None

##### Edge cases (F34)

- None

#### F35 — Monetization (ads/subscriptions)

- **Priority (MoSCoW):** Won't
- **Complexity:** Medium
- **Dependencies:** None

##### Description (F35)

Monetization is explicitly out of scope for V1.

##### Acceptance criteria (F35)

- Not implemented in V1.

##### Technical considerations / constraints (F35)

- None

##### Edge cases (F35)

- None

#### F36 — Playlist writebacks to external services

- **Priority (MoSCoW):** Won't
- **Complexity:** High
- **Dependencies:** None

##### Description (F36)

Creating playlists within Spotify/Apple/YouTube via write APIs is out of scope for V1.

##### Acceptance criteria (F36)

- Not implemented in V1.

##### Technical considerations / constraints (F36)

- None

##### Edge cases (F36)

- None

---

## Implementation planning notes (suggested sequencing)

1. **Foundation:** F4 (Provider Adapter), F3 (API endpoint), F12 (caching), F1/F2 (URL state)
2. **Core UX:** F5 (results list), F13 (source labeling), F11 (error states)
3. **Playback & actions:** F7 (preview), F8 (open), F9 (favorites), F10 (share)
4. **Quality bar:** F15/F16 (a11y + performance), F19–F21 (tests), F17–F18 (deploy + README)
5. **If time remains:** F22–F26 (Should features)
