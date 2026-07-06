# Backend AGENTS.md

## Scope

These instructions apply to the Spring Boot backend under `backend/`.

Backend stack:
- Java 17
- Spring Boot
- PostgreSQL

Treat this backend as part of a production-oriented enterprise system. Favor maintainability, correctness, observability, security, and horizontal scalability.

## Architecture

Use clear layered boundaries:

```text
controller/   HTTP API layer
service/      Business logic and transaction boundaries
repository/   Data access
domain/       Domain entities and business models
dto/          Request and response objects
config/       Spring configuration
security/     Authentication and authorization
exception/    Centralized error handling
```

Rules:
- Keep business logic out of controllers.
- Do not call repositories directly from controllers.
- Services own business rules, orchestration, and transaction boundaries.
- Repositories should only handle persistence concerns.
- Use DTOs for API input and output.
- Do not expose JPA entities directly through public APIs.
- Prefer constructor injection over field injection.
- Keep methods small enough to review and test.

## API Behavior

- Use stable, resource-oriented REST APIs.
- Validate request input at API boundaries.
- Return consistent error responses through centralized exception handling.
- Add pagination for list endpoints by default.
- Avoid breaking API changes unless explicitly requested.
- Keep frontend usage synchronized with backend contract changes.
- Read `docs/api-guidelines.md` before changing public API behavior.

## Database And Transactions

- Use migration-based schema changes.
- Keep transaction scopes as small as practical.
- Avoid long-running transactions.
- Avoid N+1 queries and unbounded reads.
- Add indexes for new query paths when needed.
- Use database constraints for critical invariants.
- Read `docs/database-guidelines.md` before changing persistence behavior.

## Security

- Enforce authentication and authorization on protected APIs.
- Treat all external input as untrusted.
- Never log secrets, credentials, tokens, passwords, private keys, or sensitive personal data.
- Avoid exposing internal exception details to clients.
- Use least privilege for database and external service access.
- Read `docs/security-guidelines.md` when touching auth, authorization, audit logs, PII, tenant isolation, external integrations, or sensitive business flows.

## Scalability And Availability

- Keep request handlers stateless where practical.
- Do not rely on local process memory for shared business state.
- Design retryable mutations to be idempotent when appropriate.
- Add timeouts for external service calls.
- Avoid slow blocking work in request paths.
- Make scheduled or background jobs safe for retries.

## Testing

- Add unit tests for business logic.
- Add integration tests for important API, persistence, and security flows.
- Add regression tests for bug fixes when practical.
- Test validation, authorization, error handling, and edge cases.
- Read `docs/testing-expectations.md` before adding or changing test strategy.

## Validation

Before completing backend changes, run relevant commands when available:

```bash
cd backend
./gradlew test
```

or:

```bash
cd backend
mvn test
```

If the project uses a central validation script, prefer:

```bash
./scripts/verify.sh
```

If validation commands are not configured, state that clearly instead of claiming they passed.
