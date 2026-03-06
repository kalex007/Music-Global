# RFC-007 - Favorites and Shareable Deep Links

## Summary

Add local persistence and sharing so users can save discoveries, revisit them, and send links that restore context. This RFC completes the personal utility layer of the MVP without introducing accounts.

## Features and Requirements Addressed

- F9 Favorites with localStorage and Favorites view
- F10 Share with Web Share API and clipboard fallback
- Deep-link production for shared URLs

## Implementation Order Role

- Builds on: RFC-002, RFC-004, RFC-005
- Future RFCs that build on this: RFC-008, RFC-009, RFC-010
- Complexity: Medium

## Technical Approach

### Architecture Diagram (Textual)

- `components/favorites/FavoritesPanel.tsx` renders persisted favorites.
- `lib/utils/favorites.ts` encapsulates localStorage schema, cap, and recovery behavior.
- Result cards expose favorite and share actions using normalized item data and current URL state.

### Data Flow

1. User toggles favorite on a result item.
2. Client writes a minimal favorite record keyed by `provider:id` to localStorage.
3. Favorites panel rehydrates from localStorage on load.
4. User clicks Share on an item or country context.
5. Client constructs `/?country=XX&id=PROVIDER_ID` or `/?country=XX`.
6. App uses Web Share if available, else clipboard fallback.

## API Contracts and Interfaces

No new server endpoints.

Local storage schema:

```ts
type FavoriteRecord = {
  key: string
  provider: string
  id: string
  title: string
  artist: string
  artworkUrl: string
  openUrl: string
  preview: { type: "youtube_iframe" | "audio"; urlOrId: string }
  savedAt: string
  schemaVersion: 1
}
```

## Data Models and Storage

- Browser localStorage only.
- Cap favorites at 200 entries.
- Evict oldest record on overflow.
- Corrupt storage payload must be reset safely.

## State Management

- Persisted client state for favorites.
- Share state is transient only.
- URL remains the source of truth for navigable context.

## Required File Structure

```text
components/favorites/
  FavoritesPanel.tsx
  FavoriteButton.tsx
lib/utils/
  favorites.ts
  share.ts
```

## Business Logic

Pseudocode:

```text
on favorite toggle(item):
  read favorites
  if item exists -> remove
  else add with savedAt timestamp
  if total > 200 -> remove oldest
  persist updated list

on share(item?, country):
  build deep link
  if navigator.share available:
    invoke native share
  else if clipboard available:
    copy URL
  else:
    show manual copy fallback
```

## UI and UX Specifications

- Favorite state must be visually obvious and reversible.
- Favorites panel should support open and preview actions using the same shared item controls where practical.
- Share success and failure feedback should be concise and non-blocking.

## Error Handling

- localStorage parse failures reset to a clean empty state and show a small notice.
- Clipboard permission denial falls back to manual copy UI.
- Sharing failures must not affect core browsing behavior.

## Security, Accessibility, and Performance

- No PII or account data stored.
- Favorite and share icon buttons require `aria-label`.
- localStorage payload should be minimal and versioned.

## Rules.md Notes

- Implements the no-account local favorites requirement.
- Aligns with privacy constraints and deep-link behavior.

## Testing Strategy

- Unit tests for add, remove, dedupe, overflow, and recovery behavior.
- Component tests for toggling favorite state and favorites rehydration.
- Tests for share URL construction and clipboard fallback behavior.

## Acceptance Criteria

- Users can save and unsave any item.
- Favorites persist after refresh and browser restart.
- Favorites view lists saved items and supports relevant actions.
- Favorites are capped at 200 and oldest entries are evicted on overflow.
- Share action creates a URL containing at least `country`, and item `id` when applicable.
- Web Share is used when supported; clipboard fallback works otherwise.
- Clipboard denial or storage corruption does not crash the app.

## Risks and Edge Cases

- Favorite records becoming stale relative to live results. Mitigation: store only the data needed for local replay.
- Browser privacy modes reducing storage access. Mitigation: graceful failure messaging.
