# AGENTS.md

## Project Context

This is an enterprise-grade frontend-backend separated application.

Technology stack:
- Backend: Java 17, Spring Boot
- Frontend: React, TypeScript
- Database: PostgreSQL

Architecture goals:
- High availability
- Scalability
- Maintainability
- Security
- Observability
- Clear separation between frontend, backend, and database concerns

Codex should treat this project as a production-oriented system, not a demo or prototype.

## General Engineering Principles

- Follow existing project patterns before introducing new ones.
- Prefer simple, explicit, maintainable code over clever abstractions.
- Keep changes scoped to the requested task.
- Avoid broad refactors unless explicitly requested.
- Do not introduce new dependencies without explaining why they are needed.
- Favor backward-compatible changes for APIs, database schema, and user-facing behavior.
- Update documentation when changing architecture, API behavior, security assumptions, configuration, or operational behavior.
- If requirements are ambiguous, make a reasonable assumption and state it clearly.
- If validation cannot be run, explain why and describe the remaining risk.

## Agent Behavior

- Inspect existing code before editing.
- Do not rewrite unrelated files.
- Prefer minimal, reviewable changes.
- When touching both frontend and backend, verify API contracts from both sides.
- Before finishing, summarize changed files, validation run, and remaining risks.

## Repository Structure

Expected high-level structure:

```text
backend/      Spring Boot backend application
frontend/     React + TypeScript frontend application
docs/         Architecture, API, security, and operational documentation
scripts/      Local validation and automation scripts
.agents/      Codex project skills
.codex/       Codex project rules and hooks
```

Keep backend and frontend concerns separated. Shared contracts should be documented through API specifications rather than duplicated manually.

## Local Instructions

- For backend changes, also read `backend/AGENTS.md`.
- For frontend changes, also read `frontend/AGENTS.md`.
- For API changes, also read `docs/api-guidelines.md`.
- For database or persistence changes, also read `docs/database-guidelines.md`.
- For authentication, authorization, tokens, PII, tenant isolation, or other sensitive flows, also read `docs/security-guidelines.md`.
- For test strategy or validation work, also read `docs/testing-expectations.md`.

## Backend Summary

- Use Java 17 and Spring Boot conventions.
- Keep business logic out of controllers.
- Do not call repositories directly from controllers.
- Services own business rules and transaction boundaries.
- Use DTOs for API input and output.
- Do not expose JPA entities directly through public APIs.
- Validate request input at API boundaries.
- Use centralized exception handling for consistent API errors.
- Add pagination for list endpoints by default.
- Avoid N+1 queries and unbounded database reads.

Detailed backend rules live in `backend/AGENTS.md`.

## Frontend Summary

- Use React and TypeScript.
- Prefer typed components and explicit props.
- Avoid `any` unless there is a clear justification.
- Separate API access from presentation components.
- Handle loading, empty, success, and error states.
- Use accessible form controls and semantic HTML.
- Do not store secrets in frontend code.
- Keep frontend API assumptions synchronized with backend behavior.

Detailed frontend rules live in `frontend/AGENTS.md`.

## API Contract Summary

- Use JSON request and response bodies.
- Use stable, resource-oriented REST APIs.
- Use appropriate HTTP methods and status codes.
- Keep response shapes consistent.
- Use a consistent error response structure.
- Avoid breaking API changes unless explicitly requested.
- Coordinate backend and frontend changes when API behavior changes.

Detailed API rules live in `docs/api-guidelines.md`.

## PostgreSQL Summary

- Schema changes should be migration-based.
- Avoid destructive migrations without explicit approval.
- Add indexes for important query paths.
- Avoid unbounded reads on large tables.
- Use database constraints for critical invariants.
- Keep transaction scopes as small as practical.
- Protect sensitive data appropriately.

Detailed database rules live in `docs/database-guidelines.md`.

## Security Summary

- Validate all external input.
- Enforce authentication and authorization on protected APIs.
- Treat frontend input as untrusted.
- Never log secrets, credentials, tokens, passwords, private keys, or sensitive personal data.
- Avoid exposing internal exception details to clients.
- Use least privilege for database and service access.
- Add tests for security-sensitive changes.

Detailed security rules live in `docs/security-guidelines.md`.

## High Availability And Scalability

- Keep APIs stateless where practical.
- Do not rely on local process memory for shared business state.
- Avoid sticky-session assumptions unless explicitly documented.
- Use idempotency for retryable mutation operations when appropriate.
- Make background jobs safe for retries.
- Add timeouts for external service calls.
- Avoid blocking slow operations in request paths.
- Keep database queries efficient and observable.
- Prefer clear module boundaries that allow future service extraction, but do not prematurely split services.

## Observability

- Add meaningful logs around important business events and failures.
- Prefer structured logs where the project supports them.
- Include correlation or request IDs where available.
- Do not log sensitive data.
- Expose health checks for operational readiness.
- Add metrics or tracing hooks for critical flows when observability infrastructure exists.

## Testing Expectations

- New functionality should include relevant tests.
- Bug fixes should include regression tests when practical.
- Backend changes should cover business logic, validation, authorization, error handling, and important API/persistence flows.
- Frontend changes should cover important user interactions and loading, empty, success, and error states.
- If tests are not added, explain why.

Detailed testing rules live in `docs/testing-expectations.md`.

## Validation Commands

Before completing a task, run relevant checks when available.

Backend examples:

```bash
cd backend
./gradlew test
```

or:

```bash
cd backend
mvn test
```

Frontend examples:

```bash
cd frontend
npm run typecheck
npm run lint
npm test
npm run build
```

Project-level validation example:

```bash
./scripts/verify.sh
```

If a command does not exist yet, state that it is not configured instead of claiming it passed.

## Dependency Policy

- Do not add dependencies casually.
- Prefer standard library, existing project utilities, or established framework features.
- If a new dependency is necessary, explain why it is needed, why existing tools are insufficient, and what maintenance, security, or operational risks it introduces.

## Documentation Policy

Update documentation when changing:
- Architecture
- API behavior
- Security assumptions
- Database schema
- Deployment or runtime configuration
- Operational procedures
- Major user workflows

Prefer concise and accurate documentation over broad generic prose.

## Codex Workflow

When Codex performs a task:

1. Read this `AGENTS.md`.
2. Read local instructions relevant to the files being changed.
3. Inspect relevant existing code before editing.
4. For non-trivial tasks, make a short implementation plan.
5. Edit only files needed for the task.
6. Add or update tests when appropriate.
7. Run relevant validation commands.
8. Summarize changes, validation results, and any remaining risks.

For code reviews:
- Report findings first.
- Order findings by severity.
- Include file and line references.
- Focus on bugs, security risks, architecture violations, missing tests, and behavioral regressions.
- If no issues are found, say so clearly and mention residual test gaps.

## Things To Avoid

- Do not bypass authentication, authorization, validation, or audit logic.
- Do not expose database entities directly through public APIs.
- Do not introduce global mutable state for shared business behavior.
- Do not hard-code environment-specific values.
- Do not add broad refactors while implementing a narrow feature.
- Do not silently ignore failing tests or validation commands.
- Do not use local-only behavior for features that must work in horizontally scaled deployments.
