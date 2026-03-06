# RFC-002 - Provider Contracts and Domain Modeling

## Summary

Define the normalized domain model and provider adapter interface that decouple the UI from any specific music source. This RFC is the contract layer that all server and client feature work depends on.

## Features and Requirements Addressed

- F4 Provider Adapter + normalized `TrackItem` model
- Shared error model used by API and client UI
- Provider-agnostic source labeling support

## Implementation Order Role

- Builds on: RFC-001
- Future RFCs that build on this: RFC-003, RFC-005, RFC-006, RFC-007, RFC-008, RFC-010
- Complexity: Medium

## Technical Approach

### Architecture Diagram (Textual)

- `lib/providers/types.ts` defines `TrackItem`, `ProviderAdapter`, and related supporting types.
- `lib/providers/index.ts` exposes the active provider factory.
- All route handlers depend on the adapter interface, never on raw upstream payloads.

### Data Flow

1. Route handler requests `ProviderAdapter.getTop(country, limit)`.
2. Provider adapter returns `TrackItem[]`.
3. UI consumes `TrackItem[]` without knowledge of upstream provider shape.

## API Contracts and Interfaces

Primary interface:

```ts
export type TrackItem = {
  provider: "youtube" | string
  id: string
  rank: number
  title: string
  artist: string
  artworkUrl: string
  openUrl: string
  preview: { type: "youtube_iframe" | "audio"; urlOrId: string }
  genre?: string
  year?: string
}

export interface ProviderAdapter {
  readonly provider: string
  getTop(countryCode: string, limit: number): Promise<TrackItem[]>
}

export type ApiError = {
  code: string
  message: string
  details?: unknown
}
```

## Data Models and Storage

- No database changes.
- Type models are source-of-truth contracts shared by route handlers, tests, and UI components.

## State Management

- Global app state remains URL-driven.
- This RFC introduces no new runtime store.

## Required File Structure

```text
lib/
  providers/
    types.ts
    index.ts
types/
  api.ts
```

## Business Logic

Pseudocode:

```text
define normalized track contract
define provider adapter contract
define API error contract
define provider registry that returns active adapter
```

## UI and UX Specifications

- Source labels must be derivable from `TrackItem.provider` and adapter metadata.
- Optional metadata fields must be represented as nullable or undefined-safe values.

## Error Handling

- Contracts must allow stable error surfaces even when upstream providers vary.
- The API error shape must be serializable and safe for client display.

## Security, Accessibility, and Performance

- No secret material in types or provider registry exports.
- Track model should remain minimal to keep payloads small.

## Rules.md Notes

- Satisfies the non-negotiable "provider adapter pattern."
- Locks the normalized `TrackItem` shape required by the rules.

## Testing Strategy

- Unit tests for type-guard helpers if any runtime validation is added.
- Contract-oriented tests can be added in RFC-010, but the interfaces are defined here.

## Acceptance Criteria

- A single normalized `TrackItem` type exists and matches the required fields.
- A `ProviderAdapter` interface exists with `getTop(countryCode, limit)`.
- API errors have a stable `{ code, message, details? }` shape.
- Provider registry or selection entry point exists without leaking provider specifics into UI modules.

## Risks and Edge Cases

- Contract drift between UI and provider normalization. Mitigation: centralize types here.
- Overloading `TrackItem` with provider-only data. Mitigation: keep it intentionally minimal.
