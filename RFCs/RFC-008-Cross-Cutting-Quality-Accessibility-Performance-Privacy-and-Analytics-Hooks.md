# RFC-008 - Cross-Cutting Quality: Accessibility, Performance, Privacy, and Analytics Hooks

## Summary

Harden the implemented MVP by applying consistent accessibility behavior, privacy-safe analytics instrumentation hooks, performance safeguards, and operational logging boundaries across all earlier RFCs.

## Features and Requirements Addressed

- F14 Security and privacy baseline reinforcement
- F15 Accessibility requirements
- F16 Performance targets and responsiveness safeguards
- F26 Analytics event tracking (optional, privacy-conscious)

## Implementation Order Role

- Builds on: RFC-003, RFC-005, RFC-006, RFC-007
- Future RFCs that build on this: RFC-009, RFC-010
- Complexity: Medium

## Technical Approach

### Architecture Diagram (Textual)

- `lib/analytics/events.ts` defines canonical event names and payload shapes.
- `lib/analytics/client.ts` provides a no-op by default and optional enabled implementation.
- Shared UI controls are audited and updated for focus, keyboard, and ARIA requirements.
- Request flows are profiled for timeout and latency instrumentation.

### Data Flow

1. UI actions invoke analytics wrapper functions.
2. Wrapper either emits to configured analytics transport or no-ops.
3. No persistent user identifier is attached.
4. Performance and accessibility improvements apply directly to prior feature components.

## API Contracts and Interfaces

Client analytics interface:

```ts
type AnalyticsEventName =
  | "country_selected"
  | "results_loaded"
  | "preview_played"
  | "open_clicked"
  | "favorite_saved"
  | "favorite_removed"
  | "share_clicked"

type TrackEvent = (name: AnalyticsEventName, payload?: Record<string, unknown>) => void
```

No new user-facing server endpoint is required.

## Data Models and Storage

- No PII storage.
- Analytics transport configuration may come from environment flags or app config.
- Logs remain server-side only for operational errors.

## State Management

- No new app-wide state store required.
- Optional analytics enablement may be read from config at bootstrap.

## Required File Structure

```text
lib/analytics/
  events.ts
  client.ts
components/shared/
  AccessibleIconButton.tsx
```

## Business Logic

Pseudocode:

```text
define event names and payload contracts
if analytics disabled:
  track() -> noop
else:
  send event without user identifier

measure results load latency from fetch start to successful render-ready data
instrument action events on preview, open, favorite, share
```

## UI and UX Specifications

- All icon-only controls must have descriptive labels.
- Focus indicators must be visible on keyboard navigation.
- Retry and share feedback must be understandable to assistive tech.

## Error Handling

- Analytics failures must never surface to users or break actions.
- Client logging should remain minimal; avoid noisy console output.
- Server errors may use `console.error` without sensitive details.

## Security, Accessibility, and Performance

- Enforce no secrets or provider payload dumps in the browser.
- Ensure one-preview-at-a-time control remains keyboard reachable.
- Optimize image sizing and avoid avoidable rerenders or heavy dependencies.
- Aim for median country-to-results latency of 3 seconds excluding provider spikes.

## Rules.md Notes

- Directly implements the accessibility, performance, security, and analytics sections of the rules.
- Preserves the "no PII, no accounts" baseline.

## Testing Strategy

- Accessibility-focused component assertions for labels and focusability.
- Performance-oriented unit tests where deterministic, otherwise checklist-based verification.
- Analytics tests assert payload shape and no-op behavior when disabled.

## Acceptance Criteria

- All interactive controls across the app are keyboard reachable.
- Icon-only controls have `aria-label` values.
- Visible focus styles are present.
- Analytics events exist for the specified actions and can be disabled cleanly.
- No persistent user identifiers or PII are emitted by default.
- Existing flows meet the documented timeout and responsiveness behavior.

## Risks and Edge Cases

- Over-instrumentation increasing complexity. Mitigation: thin wrapper and limited event set.
- Ad blockers preventing analytics transport. Mitigation: transport must fail silently.
