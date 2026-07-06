# Testing Expectations

## Goals

Tests should protect critical behavior, make changes safer, and support long-term maintainability without becoming brittle.

## General Rules

- New functionality should include relevant tests.
- Bug fixes should include regression tests when practical.
- Follow existing test patterns before introducing new ones.
- Prefer behavior-focused tests over implementation-detail tests.
- Keep tests deterministic and isolated.
- If tests are not added, explain why.

## Backend Testing

Add unit tests for:
- Business rules
- Service-layer branching
- Validation behavior
- Error handling
- Permission-sensitive logic

Add integration tests for:
- Important API flows
- Persistence behavior
- Transaction-sensitive behavior
- Security-sensitive endpoints
- Critical regression scenarios

Backend tests should cover:
- Success paths
- Validation failures
- Authorization failures
- Not-found behavior
- Edge cases and boundary conditions

## Frontend Testing

Add tests for:
- Important user interactions
- Form validation
- Loading states
- Empty states
- Error states
- Successful submission or update flows
- Permission-dependent UI behavior when applicable

Frontend tests should focus on user-visible behavior and avoid relying on internal component implementation details.

## API Contract Testing

When backend and frontend behavior change together:
- Verify request and response shapes.
- Test error response handling.
- Keep frontend assumptions aligned with backend behavior.
- Prefer contract or integration coverage for critical flows.

## Validation Commands

Run relevant validation commands when available:

```bash
cd backend
./gradlew test
```

```bash
cd frontend
npm run typecheck
npm run lint
npm test
npm run build
```

If a project-level script exists, prefer:

```bash
./scripts/verify.sh
```

If a command is missing or cannot run, report it clearly with the remaining risk.
