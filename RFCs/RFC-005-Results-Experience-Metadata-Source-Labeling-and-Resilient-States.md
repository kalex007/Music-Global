# RFC-005 - Results Experience, Metadata, Source Labeling, and Resilient States

## Summary

Build the ranked results UI and all user-visible list states: loading, empty, error, retry, metadata rendering, and source transparency. This RFC completes the core "select country -> see results" loop.

## Features and Requirements Addressed

- F5 Results list UI with loading stability
- F6 Extended metadata display
- F11 Error, empty, and retry states
- F13 Source labeling

## Implementation Order Role

- Builds on: RFC-002, RFC-003, RFC-004
- Future RFCs that build on this: RFC-006, RFC-007, RFC-008, RFC-010
- Complexity: Medium

## Technical Approach

### Architecture Diagram (Textual)

- `components/results/ResultsList.tsx` renders ranked items.
- `components/results/ResultCard.tsx` renders an individual normalized `TrackItem`.
- `components/shared/*` provides skeleton, empty, and error state building blocks.
- Page-level controller passes fetched data and retry callbacks into results components.

### Data Flow

1. Page controller receives fetch status and normalized items.
2. Results view chooses one of four render paths: loading, error, empty, populated.
3. Populated list renders rank, artwork, title, artist, metadata, and source label.

## API Contracts and Interfaces

Consumes the response envelope from RFC-003:

- `items: TrackItem[]`
- `meta.sourceLabel`
- stable error payloads

No new server endpoints.

## Data Models and Storage

- No persistence.
- UI operates on `TrackItem[]` only.

## State Management

- Derived from RFC-004 page-level fetch state.
- Local list state allowed for presentational hover or focus handling only.

## Required File Structure

```text
components/results/
  ResultsList.tsx
  ResultCard.tsx
  ResultsHeader.tsx
components/shared/
  LoadingSkeleton.tsx
  EmptyState.tsx
  ErrorState.tsx
```

## Business Logic

Pseudocode:

```text
if status is loading -> render skeleton rows
else if status is error -> render friendly message and retry button
else if items length is 0 -> render empty state
else:
  render source label
  map items to ranked cards
  display genre/year when present
  display placeholder or hidden label when absent
```

## UI and UX Specifications

- Artwork dimensions must be fixed to avoid layout shift.
- Rank is visually prominent and stable.
- Metadata labels must avoid claiming authoritative track release dates when year derives from video publish date.
- Source label copy must clearly state that V1 uses YouTube popular music videos, not official track charts.

## Error Handling

- Retry button replays the current request parameters.
- Rate-limit errors must use tailored copy distinct from generic failures.
- Empty state must be visually distinct from error state.

## Security, Accessibility, and Performance

- All item actions must reserve space even before later RFCs add interactivity.
- List of 25 items should render quickly after data availability.
- Headings, list semantics, and button labels should support screen readers.

## Rules.md Notes

- Covers the mandatory loading, empty, and error states.
- Enforces fixed artwork sizing and source transparency.

## Testing Strategy

- Component tests for all four render states.
- Layout stability assertions where practical.
- Snapshot avoidance preferred; assert meaningful text and controls instead.

## Acceptance Criteria

- Successful fetch renders a ranked list with rank, artwork, title, and artist.
- Loading state shows skeleton UI rather than a blank page.
- Empty results render a friendly empty state.
- Error results render a human-friendly message and retry button.
- Source label is shown and accurately describes the provider semantics.
- Genre and year render when available and fail safely when absent.

## Risks and Edge Cases

- Metadata inconsistency across items. Mitigation: best-effort display only.
- Long titles or artist names on mobile. Mitigation: truncation and responsive layout.
