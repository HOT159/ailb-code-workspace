# Database Guidelines

## Goals

PostgreSQL usage should support correctness, performance, maintainability, and future operational scale.

## Schema Changes

- Represent schema changes with migrations.
- Do not make manual schema changes outside migration history.
- Prefer backward-compatible migrations when practical.
- Avoid destructive migrations without explicit approval.
- Keep data migrations idempotent where practical.

## Table Design

- Use clear table and column names.
- Use database constraints for critical invariants.
- Use `not null` where values are required.
- Use foreign keys when referential integrity matters.
- Add audit fields where appropriate:

```text
created_at
updated_at
created_by
updated_by
```

## Query Design

- Avoid unbounded reads from large tables.
- Add pagination for list queries.
- Add indexes for common filtering, sorting, and lookup patterns.
- Watch for N+1 query behavior.
- Avoid loading large object graphs unless needed.
- Prefer explicit queries for performance-sensitive paths.

## Transactions

- Keep transaction scopes small.
- Put transaction boundaries in the service layer.
- Avoid long-running transactions.
- Avoid external network calls inside database transactions when practical.
- Use optimistic locking for concurrent business updates when appropriate.

## Data Safety

- Avoid storing sensitive data unless required.
- Hash passwords and sensitive credentials; never store them in plain text.
- Encrypt or otherwise protect sensitive business data when appropriate.
- Do not log raw sensitive database values.

## Operational Concerns

- Consider index impact on write-heavy tables.
- Consider migration runtime on large tables.
- Make rollback and forward-fix strategies explicit for risky migrations.
- Keep database assumptions documented when they affect application behavior.
