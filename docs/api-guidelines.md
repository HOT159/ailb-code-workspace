# API Guidelines

## Goals

APIs should be stable, predictable, easy to consume from the React frontend, and suitable for long-term enterprise maintenance.

## General Rules

- Use JSON request and response bodies.
- Use resource-oriented paths.
- Use appropriate HTTP methods and status codes.
- Keep response shapes consistent across endpoints.
- Avoid breaking changes unless explicitly requested.
- Document meaningful API behavior changes.
- Keep frontend API usage synchronized with backend contract changes.

## Paths And Methods

Prefer clear resource paths:

```text
GET    /api/users
GET    /api/users/{id}
POST   /api/users
PUT    /api/users/{id}
PATCH  /api/users/{id}
DELETE /api/users/{id}
```

Use:
- `GET` for reads.
- `POST` for creation or command-style operations.
- `PUT` for full replacement.
- `PATCH` for partial updates.
- `DELETE` for deletion.

## Requests

- Validate all request bodies, path variables, and query parameters.
- Use DTOs for request payloads.
- Do not bind public API requests directly to persistence entities.
- Keep field names stable and descriptive.
- Prefer explicit request objects for complex operations.

## Responses

- Use DTOs for response payloads.
- Do not expose JPA entities directly.
- Return only fields the client needs.
- Use consistent date, time, and enum formats.
- Use pagination for list endpoints by default.

Example paginated response:

```json
{
  "items": [],
  "page": 1,
  "pageSize": 20,
  "total": 0
}
```

## Errors

Use a consistent error shape:

```json
{
  "code": "VALIDATION_ERROR",
  "message": "Request validation failed",
  "details": []
}
```

Rules:
- Do not expose stack traces or internal exception details.
- Use stable error codes that frontend code can handle.
- Provide useful messages without leaking sensitive data.

## Compatibility

- Prefer additive changes over breaking changes.
- Do not remove or rename response fields without explicit approval.
- Version APIs when compatibility cannot be preserved.
- Coordinate backend and frontend updates in the same change when practical.
