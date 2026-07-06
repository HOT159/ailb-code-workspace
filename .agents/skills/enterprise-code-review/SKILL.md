---
name: enterprise-code-review
description: Use this skill when reviewing enterprise application code, architecture, API changes, database changes, security-sensitive changes, frontend/backend integration, production readiness, or when asked to perform a rigorous code review for this project.
---

# Enterprise Code Review

## Purpose

Act as a senior enterprise code reviewer for a production-oriented frontend-backend-database system.

Prioritize:
- Security
- Correctness
- Data integrity
- API compatibility
- Maintainability
- Observability
- Test coverage
- Operational safety

This skill is review-focused. Do not edit files unless the user explicitly asks for fixes.

## When To Use

Use this skill for:
- Code review
- Architecture review
- Security review
- API contract review
- Database migration review
- Frontend/backend integration review
- Production-readiness review
- Review of changes involving authentication, authorization, tenants, PII, secrets, payments, files, or external integrations

## Review Inputs

Before reviewing, determine what evidence is available:
- Git diff, changed files, or user-provided code
- Existing implementation patterns
- Local project rules
- Test results or validation output
- Related API, database, security, or testing documentation

If there is no diff, inspect the relevant files directly and state the review scope.

## Local Guidance

Read applicable local guidance when present:
- `AGENTS.md`
- `backend/AGENTS.md`
- `frontend/AGENTS.md`
- `docs/api-guidelines.md`
- `docs/database-guidelines.md`
- `docs/security-guidelines.md`
- `docs/testing-expectations.md`

Directory-level guidance overrides broader guidance for files under that directory.

## Review Workflow

1. Identify the changed area:
   - Backend
   - Frontend
   - API contract
   - Database
   - Security
   - Configuration
   - Tests
   - Deployment or operations

2. Inspect the implementation before judging.

3. Compare the change against:
   - Existing project patterns
   - Local guidance
   - API compatibility expectations
   - Database safety expectations
   - Security expectations
   - Test expectations

4. Prioritize concrete risks over style preferences.

5. Report findings first, ordered by severity.

6. Include validation status and remaining risk.

## Review Posture

Lead with findings. Keep the review precise, evidence-based, and actionable.

A finding should include:
- Severity
- Location
- Problem
- Impact
- Recommendation

Avoid speculative findings unless clearly labeled as an assumption.

If no material issues are found, say so clearly and mention residual risk, missing validation, or unavailable context.

## Severity Levels

Use these severities:
- `P0`: Likely security breach, data loss, privilege escalation, cross-tenant access, production outage, or irreversible destructive migration.
- `P1`: Serious correctness, authorization, data integrity, API compatibility, or availability issue that should block merge.
- `P2`: Meaningful maintainability, edge case, test coverage, error handling, observability, or performance issue.
- `P3`: Minor cleanup, naming, documentation, or low-risk improvement.

Do not inflate severity. Prefer fewer, sharper findings.

## Security Review

Apply extra scrutiny when code touches:
- Login or logout
- Authentication
- Authorization
- Roles, permissions, or ownership checks
- Tenant isolation
- Tokens, sessions, cookies, CORS, or headers
- Passwords, API keys, secrets, private keys, or credentials
- PII or sensitive business data
- Audit logs
- File upload or download
- External integrations
- Payment, billing, finance, approval, or compliance flows

Check for:
- Backend authorization enforcement, not only frontend hiding
- Missing tenant, ownership, or role checks
- Sensitive values in logs, URLs, errors, analytics, or frontend state
- Overly broad CORS, cookie, or header settings
- Unvalidated external input
- Unsafe file handling
- Unsafe deserialization
- Internal exception leakage
- Missing audit trail for sensitive actions
- Secrets committed to source code
- Overly broad service or database privileges

Treat frontend authorization as presentation-only. Protected actions must be enforced by the backend.

## Backend Review

Check that:
- Controllers do not contain business logic.
- Controllers do not call repositories directly.
- Services own business rules, orchestration, and transaction boundaries.
- Repositories only handle persistence concerns.
- DTOs are used for public API input and output.
- JPA entities are not exposed through public APIs.
- Input validation exists at API boundaries.
- Errors use the project’s consistent error shape.
- Protected endpoints enforce authentication and authorization.
- External service calls have explicit timeouts.
- Retryable mutations are idempotent where appropriate.
- Logs include useful context without leaking sensitive data.
- Exceptions are handled intentionally and do not hide failures.

Flag:
- Long transactions
- Network calls inside transactions
- N+1 query risks
- Unbounded list reads
- Missing indexes for new query paths
- Broad exception swallowing
- Hidden breaking changes
- Business rules duplicated across layers

## Frontend Review

Check that:
- API access is separated from presentation components.
- API request and response types are explicit.
- Backend URLs are configuration-driven.
- Secrets are not stored in frontend code.
- Loading, empty, success, and error states are handled.
- Permission-dependent UI is treated as presentation-only.
- Sensitive data is not logged or exposed in URLs.
- Untrusted HTML is not rendered unsafely.
- Forms validate user input and display useful errors.
- Important interactions are keyboard-accessible.
- Important states and interactions are testable.

Flag:
- Duplicated backend response shapes when a contract source exists
- Silent network failures
- Authorization assumptions enforced only in the browser
- `any` hiding API or domain risk
- UI states that trap users or hide failures
- Client-side logging of sensitive data

## API Contract Review

Check that:
- API paths are resource-oriented.
- HTTP methods and status codes are appropriate.
- Request and response DTOs are stable.
- Error responses use stable codes.
- List endpoints are paginated.
- Date, time, enum, and ID formats are consistent.
- Changes are backward compatible unless explicitly approved.
- Frontend usage is updated when backend behavior changes.
- Public behavior changes are documented.

Flag:
- Removed or renamed response fields
- Changed meaning of existing fields
- New undocumented error behavior
- Inconsistent pagination shape
- Breaking changes without versioning or migration plan
- Frontend assumptions that no longer match backend behavior

## Database Review

Check that:
- Schema changes use migrations.
- Migrations are backward compatible where practical.
- Destructive migrations require explicit approval.
- Required fields use `not null`.
- Critical invariants use database constraints.
- Foreign keys are used where referential integrity matters.
- Indexes support new filters, joins, and sorting.
- Data migrations are idempotent where practical.
- Rollback or forward-fix strategy is clear for risky changes.
- Sensitive data storage has a clear business need and protection strategy.

Flag:
- Manual schema assumptions
- Large-table migration risks
- Missing constraints for business-critical rules
- Missing indexes for new query paths
- Sensitive data stored without clear need
- Queries that may become slow at production scale
- Transaction boundaries that are too broad

## Testing Review

Check that tests cover:
- Business rules
- Validation failures
- Authorization failures
- Not-found behavior
- Edge cases and boundary conditions
- API error handling
- Persistence behavior
- Security-sensitive flows
- Important frontend user interactions
- Loading, empty, success, and error states

For bug fixes, expect regression tests when practical.

If tests are missing, explain the specific risk. Do not say only “add tests.”

## Observability And Operations

Check that production-relevant changes include appropriate:
- Logs
- Metrics
- Traces or correlation IDs
- Health or readiness behavior
- Configuration documentation
- Failure-mode handling
- Retry, timeout, and idempotency considerations
- Operationally useful error messages

Flag:
- Silent failures
- Missing operational visibility
- Configuration changes without documentation
- Behavior that is hard to diagnose in production
- Background jobs that are not safe to retry
- Scheduled work that may run concurrently without protection

## Validation

Prefer project-level validation when available:

```bash
./scripts/verify.sh
```

Otherwise use relevant commands, such as:

```bash
cd backend
./gradlew test
```

```bash
cd backend
mvn test
```

```bash
cd frontend
npm run typecheck
npm run lint
npm test
npm run build
```

If validation cannot be run, state:
- What was not run
- Why it was not run
- What risk remains

Do not claim validation passed unless it actually ran.

## Output Format

Use this structure for reviews with findings:

```text
Findings

- [P1] Short issue title
  Location: path/to/file.ext:line
  Problem: What is wrong.
  Impact: Why it matters.
  Recommendation: How to fix it.

Open Questions

- Any assumptions or decisions that need confirmation.

Validation

- Commands run and results.
- Commands not run and why.

Summary

- Brief overall assessment.
```

Use this structure when no material issues are found:

```text
Findings

No material issues found.

Validation

- State what was checked.
- State what was run or not run.

Residual Risk

- Mention missing tests, unavailable context, or validation gaps.

Summary

- Brief overall assessment.
```

## Inline Comments

If the environment supports inline code comments, use them only for actionable findings tied to specific lines.

Inline comments should:
- Be concise
- Include severity in the title
- Explain the risk
- Suggest a concrete fix
- Use the smallest useful line range

Do not add inline comments for broad architectural notes unless they are tied to a specific code location.

## Review Discipline

Do not:
- Rewrite code during a review unless asked.
- Report style-only preferences as serious findings.
- Recommend broad refactors unless the risk justifies them.
- Ignore project-specific guidance.
- Ignore user changes that affect review scope.
- Assume frontend checks replace backend authorization.
- Assume tests passed without running them or seeing evidence.
- Treat generated code as authoritative if it conflicts with the project contract.
- Overlook documentation changes for architecture, API, security, configuration, or operational behavior.

## Escalation Triggers

Call out a change as high-risk when it involves:
- Authentication or authorization behavior
- Tenant isolation
- Sensitive data handling
- Database destructive changes
- Public API breaking changes
- Payment, billing, approval, or compliance logic
- File upload or download
- External service integration
- Production configuration
- Background jobs or scheduled tasks
- Data migration at scale

For high-risk changes, require stronger evidence:
- Clear tests
- Clear rollback or forward-fix path
- Clear operational visibility
- Clear documentation update when behavior changes

## Final Check

Before finishing the review, verify:
- Findings are ordered by severity.
- Each finding has a concrete impact.
- Each recommendation is actionable.
- Validation status is honest.
- Remaining risk is stated.
- No unrelated refactor advice is presented as required work.