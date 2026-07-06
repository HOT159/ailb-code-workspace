# Security Guidelines

## Goals

Security-sensitive code should be conservative, explicit, tested, and easy to review.

## Core Rules

- Validate all external input.
- Enforce authentication and authorization on protected APIs.
- Treat frontend input as untrusted.
- Use least privilege for database, service, and infrastructure access.
- Avoid exposing internal exception details to clients.
- Never log secrets or sensitive personal data.

## Sensitive Data

Never log:
- Passwords
- Access tokens
- Refresh tokens
- API keys
- Private keys
- Session identifiers
- Credentials
- Sensitive personal data

When sensitive data must be stored:
- Store only what is required.
- Hash or encrypt where appropriate.
- Limit access to the smallest necessary scope.
- Avoid returning sensitive fields to the frontend.

## Authentication And Authorization

- Authentication proves identity.
- Authorization proves permission.
- Do not treat authentication as authorization.
- Check authorization for protected operations.
- Keep tenant, ownership, and role checks explicit.
- Add tests for authorization-sensitive changes.

## API Security

- Validate request bodies, path variables, and query parameters.
- Use consistent error handling.
- Do not leak stack traces or internal exception messages.
- Use secure defaults for CORS, cookies, headers, and token handling.
- Use idempotency for retryable sensitive mutations when appropriate.

## Frontend Security

- Do not store secrets in frontend code.
- Avoid rendering untrusted HTML.
- Avoid leaking tokens or sensitive data through logs, URLs, analytics, or client-side errors.
- Treat authorization decisions made in the frontend as presentation-only; backend enforcement is required.

## Review Triggers

Apply extra scrutiny when touching:
- Login and logout flows
- Token handling
- Permissions and roles
- Tenant isolation
- Audit logs
- PII or sensitive business data
- External integrations
- File upload or download behavior
- Payment, billing, or financial flows
