# 0001 API Contract Source

## Status

Accepted

## Context

The project has separate frontend and backend applications. API behavior needs a stable contract that can be reviewed, tested, and used for frontend type generation.

Without a single authoritative API contract, frontend and backend assumptions can drift over time.

## Decision

Use `docs/api/openapi.yaml` as the authoritative public API contract.

Backend public API behavior changes must update this file. Frontend API types should be generated from this contract when available.

## Consequences

- API changes become reviewable before runtime.
- Frontend and backend can share a stable contract.
- Manual duplication of API response shapes should be avoided.
- Breaking API changes require explicit approval and a migration or versioning plan.