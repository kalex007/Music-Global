# RFC-009 - Post-MVP Discovery Enhancements

## Summary

Implement the should-have improvements that enrich repeated use without changing the MVP architecture: recent countries, "Use my country", search within results, and now playing mini-bar.

## Features and Requirements Addressed

- F22 Search within results
- F23 Recent countries
- F24 Now playing mini-bar
- F25 Country auto-detect and shortcut

## Implementation Order Role

- Builds on: RFC-004, RFC-006, RFC-007, RFC-008
- Future RFCs that build on this: RFC-010
- Complexity: Medium

## Technical Approach

### Architecture Diagram (Textual)

- Recent countries extend the country selector experience with localStorage-backed quick links.
- Search input filters already fetched items client-side.
- Mini-bar consumes centralized playback state from RFC-006.
- Locale-based country suggestion derives from browser locale, not geolocation.

### Data Flow

1. Country selection appends ISO code to recent-country history.
2. Search input filters the in-memory `TrackItem[]`.
3. Active playback state hydrates a bottom or sticky now-playing mini-bar.
4. Locale detection suggests a country shortcut at page load if mappable.

## API Contracts and Interfaces

No new server endpoints.

Client interfaces:

```ts
type RecentCountryRecord = {
  code: string
  lastSelectedAt: string
}
```

## Data Models and Storage

- localStorage for recent countries, capped at 5.
- No persistence required for search input or mini-bar state beyond current session.

## State Management

- Search term is local UI state, derived against current items.
- Recent countries persist locally.
- Mini-bar reads from centralized playback state.

## Required File Structure

```text
components/country-select/
  RecentCountries.tsx
  UseMyCountry.tsx
components/results/
  ResultsSearch.tsx
components/preview/
  NowPlayingBar.tsx
lib/utils/
  localeCountry.ts
```

## Business Logic

Pseudocode:

```text
on country select(code):
  persist code to recent list, unique, newest first, max 5

on search input(term):
  debounce 150 to 300 ms
  filter items where title or artist includes term case-insensitively

on page load:
  inspect browser locale
  if locale maps to supported ISO code:
    show "Use my country" shortcut

if playback state is active:
  show mini-bar with title, artist, stop button
```

## UI and UX Specifications

- Recent countries should be quick-action buttons, not a second dropdown.
- Search is scoped clearly to the current result set.
- Mini-bar should not obstruct primary controls on small screens.
- Country suggestion must be easy to dismiss or ignore.

## Error Handling

- Invalid recent-country storage entries should be ignored.
- Unmappable browser locale produces no visible error.
- Search with no matches shows a filter-specific empty state and clear option.

## Security, Accessibility, and Performance

- No geolocation permission prompts.
- Search filtering must be fast and local only.
- Mini-bar controls inherit accessibility guarantees from playback controls.

## Rules.md Notes

- Fits the explicit Phase 2 should-have list in `Rules.md`.
- Respects privacy guidance by using browser locale instead of precise location.

## Testing Strategy

- Unit tests for recent-country dedupe and capping.
- Component tests for search filtering and no-match state.
- Mini-bar tests for visibility and stop action.

## Acceptance Criteria

- Recent countries show the last 5 unique selections and persist on reload.
- Clicking a recent country triggers the same flow as the dropdown.
- Search filters the current list client-side and can be cleared.
- No-match search state is user friendly.
- "Use my country" appears only when browser locale maps to a supported ISO code.
- Now playing mini-bar appears during active playback and can stop playback immediately.

## Risks and Edge Cases

- Confusion between filtered empty state and no-data empty state. Mitigation: distinct copy.
- Mini-bar crowding mobile layouts. Mitigation: compact sticky design and responsive spacing.
