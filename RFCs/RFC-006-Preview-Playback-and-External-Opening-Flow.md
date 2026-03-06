# RFC-006 - Preview Playback and External Opening Flow

## Summary

Implement the playback loop and outbound listening flow that convert passive browsing into active sampling. This RFC adds 30-second preview playback with single-active enforcement and secure external open behavior.

## Features and Requirements Addressed

- F7 30-second preview playback with single active player
- F8 Open-in-streaming link

## Implementation Order Role

- Builds on: RFC-002, RFC-004, RFC-005
- Future RFCs that build on this: RFC-008, RFC-009, RFC-010
- Complexity: High

## Technical Approach

### Architecture Diagram (Textual)

- `components/preview/PreviewPlayer.tsx` hosts the provider-specific player surface.
- `components/results/ResultCard.tsx` triggers preview and open actions.
- A page-level playback controller keeps a single active item and stop timer.

### Data Flow

1. User clicks Preview on an item.
2. Playback controller checks current active item.
3. If another item is playing, it is stopped first.
4. Controller mounts or updates YouTube IFrame player for the selected item.
5. A 30-second timer starts; manual stop or country change clears it.
6. User clicks Open to launch the provider destination in a new tab.

## API Contracts and Interfaces

No new server endpoints.

Client interfaces:

```ts
type PlaybackState = {
  activeItemId?: string
  status: "idle" | "playing" | "stopped" | "blocked"
  startedAt?: number
}
```

Analytics hooks consumed later:

- `preview_played`
- `open_clicked`

## Data Models and Storage

- No persistence required.
- Ephemeral playback state only.

## State Management

- Centralized page-level playback state or lightweight React context.
- Single active player globally across the page.

## Required File Structure

```text
components/preview/
  PreviewPlayer.tsx
  PreviewControls.tsx
lib/utils/
  clamp.ts
```

## Business Logic

Pseudocode:

```text
on preview click(item):
  if active item exists and differs:
    stop active player
  start player for item.preview.urlOrId
  set active item
  start 30 second timer

on timer expiration:
  stop player
  clear active item

on manual stop or country change:
  stop player
  clear timer
  clear active item

on open click(item):
  window.open(item.openUrl, "_blank", "noopener,noreferrer")
```

## UI and UX Specifications

- Preview control must visibly indicate play, stop, and active row state.
- Only one row may appear active at a time.
- Playback-blocked scenarios should show a concise fallback message instructing the user to try again.

## Error Handling

- Autoplay or embed initialization failures must not crash the list.
- If preview cannot start, show a local error state and allow retry.
- Stop timers must always be cleared on unmount to avoid leaks.

## Security, Accessibility, and Performance

- External links must use `rel="noopener noreferrer"`.
- Play and stop controls require `aria-label`.
- Playback should start only from explicit user action to satisfy mobile restrictions.
- Avoid mounting multiple iframes simultaneously.

## Rules.md Notes

- Enforces single-active preview behavior and keyboard-reachable media controls.
- Satisfies the secure external linking requirement.

## Testing Strategy

- Unit tests around timer behavior with fake timers.
- Component tests for single-active playback state.
- E2E smoke coverage of preview start and open click in RFC-010.

## Acceptance Criteria

- Clicking Preview starts playback for the selected item.
- Starting another preview stops the current preview immediately.
- Preview auto-stops at approximately 30 seconds.
- Manual stop halts playback immediately.
- Switching countries stops playback and clears active state.
- Open action launches `openUrl` in a new tab or native-handled destination securely.

## Risks and Edge Cases

- YouTube iframe focus trapping. Mitigation: isolate embed container and maintain surrounding focus order.
- Mobile autoplay restrictions. Mitigation: explicit gesture initiation and fallback copy.
