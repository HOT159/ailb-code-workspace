# 0002 Database Migration Strategy

## Status

Accepted

## Context

The project uses PostgreSQL. Database changes must be repeatable, reviewable, and safe across local, test, staging, and production environments.

Manual schema changes create drift and make deployments harder to reason about.

## Decision

Use Flyway-style migrations under:

```text
backend/src/main/resources/db/migration/
```

Migration files should use names like:

```text
V1__init_schema.sql
V2__create_users_table.sql
V3__add_user_status_index.sql
```

## Rules

- All schema changes must be represented by migrations.
- Do not manually change database schema without committing a migration.
- Do not edit migrations that may already have been applied in shared environments.
- Destructive migrations require explicit approval.
- Risky migrations must include a rollback or forward-fix strategy.
- Large-table migrations must consider lock time, batching, and index impact.
- New query paths should include index review.

## Consequences

- Schema changes are versioned and reviewable.
- Manual schema drift is discouraged.
- Deployment risk is easier to assess.
- Risky or destructive migrations receive explicit review.