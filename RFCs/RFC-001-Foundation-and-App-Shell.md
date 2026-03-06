# RFC-001 - Foundation and App Shell

## Summary

Establish the baseline Next.js application structure, configuration, shared utilities, static country data, and top-level app shell needed for every later RFC. This RFC creates the non-negotiable architectural boundaries from `Rules.md` and ensures all later work extends a stable skeleton instead of inventing structure ad hoc.

## Features and Requirements Addressed

- Architectural baseline from `Rules.md`
- Required folder structure and naming conventions
- Static ISO country list support for MVP
- Initial home page shell
- Shared error and loading primitives needed by later RFCs

## Implementation Order Role

- Builds on: none
- Future RFCs that build on this: RFC-002 through RFC-010
- Complexity: Medium

## Technical Approach

### Architecture Diagram (Textual)

- `app/page.tsx` renders the home route shell and delegates to feature components.
- `components/shared/*` contains app-wide layout and state-agnostic UI primitives.
- `lib/utils/country.ts` exposes static country metadata and validation helpers.
- `types/*` defines shared TypeScript types that are not provider-specific.

### Data Flow

1. App boots on `/`.
2. Shell loads static country options and reads URL search params.
3. No remote data fetch occurs in this RFC; the shell exposes placeholders for later RFCs.

### Required File Structure

```text
app/
  layout.tsx
  page.tsx
  globals.css
components/
  country-select/
  results/
  preview/
  favorites/
  shared/
lib/
  providers/
  analytics/
  utils/
types/
tests/
  unit/
  components/
  fixtures/
  msw/
e2e/
```

### State Management

- URL-derived state will be the source of truth, but actual country/result state wiring is deferred to RFC-004.
- Local component state is limited to presentational concerns only.

## API Contracts and Interfaces

No server API is introduced in this RFC.

Client interfaces introduced:

```ts
type CountryOption = {
  code: string
  name: string
}
```

## Data Models and Storage

- No database.
- Static ISO country list stored locally in source.
- No persistence in this RFC.

## Business Logic

Pseudocode:

```text
load static country list
read current URL params
render shell with:
  country selector placeholder
  results region placeholder
  favorites region placeholder
```

## UI and UX Specifications

- Mobile-first shell for 360px and above.
- Clear hierarchy: title, explanatory copy, country selection zone, results zone.
- Fixed-width containers and stable placeholder regions to reduce layout shift later.

## Error Handling

- Missing or invalid URL params must not crash the page.
- Shared empty-state and error-state components must accept message props and safe defaults.

## Security, Accessibility, and Performance

- No secrets in client code.
- Visible focus states on shell controls.
- App shell should stream or render without blocking on remote data.

## Rules.md Notes

- Enforces the required folder layout and provider/UI boundaries.
- Establishes the "single source of truth from URL" principle for later RFCs.
- Keeps modules small and composable.

## Testing Strategy

- Smoke-level render test for app shell.
- Utility tests for country list helpers if introduced.

## Acceptance Criteria

- Repository structure matches the baseline defined in `Rules.md`.
- Home route renders without relying on provider integrations.
- Static ISO country list is available through a dedicated utility module.
- Shared presentational primitives exist for loading, empty, and error states.
- No architecture introduced here conflicts with provider adapter or route handler requirements.

## Risks and Edge Cases

- Over-abstracting the shell before real feature needs appear. Mitigation: keep shell thin.
- Using dynamic country sources too early. Mitigation: static list only in V1.
