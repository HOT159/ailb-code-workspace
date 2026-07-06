# Project Structure

## Purpose

This document defines the standard locations for API contracts, database migrations, and tests.

Codex and developers should treat these locations as authoritative unless a later architecture decision record changes them.

## API Contract

The authoritative public API contract lives at:

```text
docs/api/openapi.yaml
```

Rules:
- Public backend API behavior changes must update `docs/api/openapi.yaml`.
- Frontend API types should be generated from `docs/api/openapi.yaml` when available.
- Do not manually duplicate backend response shapes when generated types exist.
- API examples should live under `docs/api/examples/`.
- Breaking API changes require explicit approval and a migration or versioning plan.

Standard locations:

```text
docs/api/openapi.yaml
docs/api/examples/requests/
docs/api/examples/responses/
frontend/src/api/generated/
frontend/src/api/client/
backend/src/main/java/.../dto/
```

## Database Migrations

The standard database migration directory is:

```text
backend/src/main/resources/db/migration/
```

The default migration tool is Flyway.

Migration naming:

```text
V1__init_schema.sql
V2__create_users_table.sql
V3__add_user_status_index.sql
```

Rules:
- All schema changes must be represented by migrations.
- Do not change database schema manually without committing a migration.
- Do not edit migrations that may already have been applied in shared environments.
- Destructive migrations require explicit approval.
- Risky migrations must include a rollback or forward-fix strategy.
- Large-table migrations must consider lock time, batching, and index impact.
- New query paths should include index review.

## Backend Tests

Backend tests live under:

```text
backend/src/test/java/
```

Recommended categories:

```text
backend/src/test/java/.../unit/
backend/src/test/java/.../integration/
backend/src/test/java/.../contract/
backend/src/test/java/.../security/
backend/src/test/java/.../architecture/
```

Use:
- `unit/` for business rules, service branching, mappers, validators
- `integration/` for Spring, database, repository, and important API flows
- `contract/` for API request and response shape behavior
- `security/` for authentication, authorization, tenant isolation, and sensitive flows
- `architecture/` for layer-boundary tests

Naming examples:

```text
UserServiceTest.java
UserControllerIntegrationTest.java
UserApiContractTest.java
UserAuthorizationTest.java
LayeredArchitectureTest.java
```

## Frontend Tests

Frontend tests should live near the feature or component when practical:

```text
frontend/src/features/users/UserList.test.tsx
frontend/src/api/client/userApi.test.ts
```

Shared frontend test utilities live under:

```text
frontend/src/test/
frontend/src/test/setup.ts
frontend/src/test/mocks/
frontend/src/test/fixtures/
```

End-to-end tests live under:

```text
frontend/e2e/
```

Rules:
- Critical screens should cover loading, empty, success, and error states.
- API client behavior should cover success and error responses.
- Permission-dependent UI should be tested where applicable.
- User-visible behavior is preferred over implementation-detail tests.

## Required Updates By Change Type

When changing public API behavior:
- Update `docs/api/openapi.yaml`.
- Update or regenerate frontend API types.
- Add or update backend API tests.
- Add or update frontend API handling tests when behavior affects the UI.

When changing persistence behavior:
- Add a migration under `backend/src/main/resources/db/migration/`.
- Add or update persistence/integration tests.
- Review indexes and constraints.
- Document risky migration assumptions.

When changing security-sensitive behavior:
- Add or update security tests.
- Review authorization, tenant isolation, audit logging, and sensitive data handling.
- Update security documentation when assumptions change.

When fixing a bug:
- Add a regression test when practical.