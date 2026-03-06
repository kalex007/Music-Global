# RFC-010 - Testing, Deployment Readiness, and Documentation

## Summary

Finalize the implementation with automated tests, deployment constraints, environment validation, README completeness, and release checks. This RFC turns the built application into a stable portfolio-quality deliverable.

## Features and Requirements Addressed

- F17 Deployment-ready demo with env-based configuration
- F18 README documentation
- F19 Provider normalization unit tests
- F20 Component tests for list and states
- F21 Playwright smoke test

## Implementation Order Role

- Builds on: RFC-001 through RFC-009
- Future RFCs that build on this: release only
- Complexity: Medium

## Technical Approach

### Architecture Diagram (Textual)

- Unit tests validate provider and cache logic in `lib/`.
- Component tests validate country flow, results rendering, and resilient UI states.
- MSW fixtures isolate tests from real provider APIs.
- Playwright smoke test validates the happy path against mocked or fixture-backed data.
- README and deployment config document the final operating model.

### Data Flow

1. Test harness boots with mocks and fixtures.
2. Unit tests assert normalization, validation, and cache behaviors.
3. Component tests render UI against mocked `/api/top`.
4. E2E smoke test selects a country, verifies results, starts preview, and opens an item in controlled mode.
5. Deployment checks validate required environment variables.

## API Contracts and Interfaces

No new production API endpoints.

Test interfaces and fixtures should target:

- `GET /api/top`
- `TrackItem`
- `ApiError`

## Data Models and Storage

- Test fixtures for YouTube response payloads and normalized results.
- Optional demo-mode or fixture-mode configuration for deterministic E2E behavior.

## State Management

- Test-only state is isolated from production behavior.
- Mocks should not change the runtime state architecture established in earlier RFCs.

## Required File Structure

```text
tests/
  unit/
  components/
  fixtures/
  msw/
    handlers.ts
    server.ts
e2e/
  smoke.spec.ts
README.md
```

## Business Logic

Pseudocode:

```text
unit:
  assert provider response -> TrackItem normalization
  assert query validation and limit clamp
  assert cache hit, miss, and ttl expiry behavior

component:
  assert loading, empty, error, populated states
  assert retry behavior
  assert country URL restoration

e2e:
  open app
  select country
  verify results render
  trigger preview
  click open
```

## UI and UX Specifications

- README must document setup, env vars, commands, provider limitations, and source semantics.
- Deployment behavior for missing env vars must fail clearly, not silently.

## Error Handling

- CI should fail on failing tests.
- Production configuration errors should surface user-safe messaging.
- Tests must never hit real YouTube APIs in CI.

## Security, Accessibility, and Performance

- Keep secrets in hosting environment only.
- E2E mode should avoid real credentials when possible.
- Test suite should cover accessibility-critical controls and stable user flows.

## Rules.md Notes

- Directly implements the minimum testing bar and README requirements.
- Aligns with the "no PR merges with failing tests" and "no real API calls in CI" rules.

## Testing Strategy

- Unit: provider normalization, query validation, cache TTL.
- Component: list rendering, loading, empty, error, retry, favorites/share controls where practical.
- E2E: one smoke test for the core happy path using mocked data.

## Acceptance Criteria

- Unit tests exist for provider normalization, query validation, and caching TTL.
- Component tests cover populated, loading, empty, and error states.
- Playwright smoke test covers selecting a country and seeing results, plus preview and open actions if fixture mode supports them.
- README documents setup, env vars, commands, limitations, and provider semantics.
- Production deployment path is documented and validates environment configuration safely.

## Risks and Edge Cases

- Flaky tests caused by timers or embedded players. Mitigation: fixture mode and fake timers where appropriate.
- Deployment surprises from missing env vars. Mitigation: explicit startup checks and documented configuration.
