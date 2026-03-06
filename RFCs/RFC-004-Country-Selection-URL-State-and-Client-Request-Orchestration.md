# RFC-004 - Country Selection, URL State, and Client Request Orchestration

## Summary

Implement the URL-driven discovery flow: country selection, deep-link restoration, request triggering, fetch cancellation, and latest-request-wins behavior. This RFC turns the data API into an interactive country exploration experience.

## Features and Requirements Addressed

- F1 Country selection with URL state
- F2 Deep links for country and item views
- F16 Request timeout and cancellation behavior on the client

## Implementation Order Role

- Builds on: RFC-001, RFC-003
- Future RFCs that build on this: RFC-005, RFC-006, RFC-007, RFC-009
- Complexity: Medium

## Technical Approach

### Architecture Diagram (Textual)

- `components/country-select/CountrySelect.tsx` owns country input interactions.
- A page-level client controller coordinates URL params, API fetches, and request lifecycle.
- Results selection state is derived from `country` and optional `id` search params.

### Data Flow

1. User selects a country from the static ISO list.
2. UI updates URL to `/?country=XX`.
3. Request orchestrator starts `fetch('/api/top?...')` with `AbortController`.
4. If user changes country mid-request, previous request is aborted.
5. On load with `?country=XX`, results auto-fetch.
6. On load with `?country=XX&id=PROVIDER_ID`, selected-item state is restored if the item is present.

## API Contracts and Interfaces

Consumes:

- `GET /api/top?country=XX&limit=N`

Client state interfaces:

```ts
type ResultsQueryState = {
  country?: string
  selectedItemId?: string
  status: "idle" | "loading" | "success" | "empty" | "error"
}
```

## Data Models and Storage

- No database.
- URL search params are the authoritative navigational state.

## State Management

- Source of truth: `country` and `id` URL params.
- Minimal local state: in-flight request status, fetched items, transient error payload.
- No external state library.

## Required File Structure

```text
components/country-select/
  CountrySelect.tsx
lib/utils/
  country.ts
app/page.tsx
```

## Business Logic

Pseudocode:

```text
read search params on mount
if country exists:
  fetch /api/top for country
on country change:
  abort previous request
  clear selected item id
  push new URL with country param
  fetch latest country results
on response:
  ignore if aborted or stale
  populate items
if id param exists:
  attempt to locate matching item and mark selected
```

## UI and UX Specifications

- Country dropdown must be keyboard accessible.
- Invalid or missing `country` query leaves app in default "select a country" state.
- Deep links must restore context without flashes or crashes.

## Error Handling

- Aborted requests must not surface as user-visible errors.
- Stale responses must be ignored.
- Invalid `id` query should not produce an error; it only suppresses highlighted selection.

## Security, Accessibility, and Performance

- No direct provider API calls from the browser.
- Fetch timeout target is 10 seconds through abort logic.
- Preserve smooth interaction when rapidly changing countries.

## Rules.md Notes

- Satisfies the URL-as-source-of-truth requirement.
- Uses `AbortController` and latest-request-wins behavior mandated by the rules.

## Testing Strategy

- Component tests for preloading from URL params.
- Interaction tests for country switching and abort behavior.
- Deep-link tests for unknown `id` values.

## Acceptance Criteria

- Selecting a country updates the URL and triggers a fetch.
- Loading the app with `?country=XX` auto-loads results for that country.
- Loading the app with `?country=XX&id=PROVIDER_ID` highlights/selects the item when present.
- Invalid or missing `id` does not crash the app.
- Changing country during loading aborts the previous request and only the latest response is rendered.

## Risks and Edge Cases

- Race conditions from rapid country switching. Mitigation: request token or abort signal checks.
- Mismatch between URL `id` and current result set. Mitigation: fail soft and render the list.
