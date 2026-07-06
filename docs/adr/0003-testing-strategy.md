# 0003 Testing Strategy

## Status

Accepted

## Context

The project needs tests that protect backend logic, API behavior, database behavior, frontend behavior, and security-sensitive flows.

A clear testing structure helps developers and Codex choose the right test location for each kind of change.

## Decision

Use layered testing.

Backend tests live under:

```text
backend/src/test/java/
```

Recommended backend categories:

```text
unit/
integration/
contract/
security/
architecture/
```

Frontend tests live near features or components when practical.

Shared frontend test utilities live under:

```text
frontend/src/test/
```

End-to-end tests live under:

```text
frontend/e2e/
```

## Rules

- New business logic should include unit tests.
- Important API behavior should include integration or contract tests.
- Security-sensitive behavior should include security tests.
- Database behavior should include persistence or integration tests.
- Bug fixes should include regression tests when practical.
- Critical frontend screens should cover loading, empty, success, and error states.

## Consequences

- Tests are easier to locate.
- Security and contract behavior have explicit homes.
- Codex can choose the right test location when implementing changes.
- Reviewers can identify test gaps more consistently.