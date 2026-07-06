# Frontend AGENTS.md

## Scope

These instructions apply to the React and TypeScript frontend under `frontend/`.

Frontend stack:
- React
- TypeScript
- API integration with the Spring Boot backend

Treat this frontend as part of a production-oriented enterprise system. Favor predictable behavior, type safety, accessibility, maintainability, and clear user feedback.

## Structure

Use clear frontend boundaries:

```text
src/
  app/          Application setup, routes, and providers
  pages/        Route-level pages
  features/     Feature-specific UI and logic
  components/   Reusable UI components
  api/          API clients and request helpers
  hooks/        Shared React hooks
  types/        Shared TypeScript types
  utils/        General utilities
```

Rules:
- Keep components focused and reasonably small.
- Separate API access from presentation components.
- Prefer feature-local code when logic belongs to one feature.
- Move shared code only when it is genuinely reused.
- Avoid broad UI rewrites while implementing narrow feature changes.

## TypeScript

- Prefer explicit types for props, API responses, and important state.
- Avoid `any` unless there is a clear justification.
- Keep API types synchronized with backend contracts.
- Prefer generated or shared API types when available.
- Do not duplicate backend response shapes manually if a contract source exists.

## React

- Keep state ownership clear.
- Avoid deeply tangled component state.
- Handle loading, empty, success, and error states for data-driven views.
- Avoid unnecessary effects; prefer derived state where possible.
- Make side effects explicit and easy to test.
- Use stable keys for lists.

## UI Design System: Ant Design

- Use Ant Design as the default UI design system for new and changed interfaces.
- Prefer Ant Design components, patterns, spacing, typography, interaction states, and icons over custom equivalents. Build a custom component only when Ant Design cannot satisfy a documented product requirement.
- Configure global visual decisions through a single top-level `ConfigProvider` and semantic design tokens. Keep colors, border radii, typography, spacing, and component overrides centralized instead of scattering hard-coded values across components.
- Preserve Ant Design's clear, restrained enterprise visual language: strong information hierarchy, compact but readable layouts, consistent alignment, and predictable interaction feedback.
- Use the standard Ant Design component for the job, including `Form` for validated data entry, `Table` or `List` for collections, `Modal` or `Drawer` for focused secondary tasks, and `Alert`, `Message`, or `Notification` for user feedback.
- Use Ant Design layout primitives and responsive breakpoints before adding bespoke layout CSS. Verify narrow-screen behavior explicitly rather than assuming desktop layouts will collapse correctly.
- Use Ant Design status semantics consistently. Do not rely on color alone to communicate success, warning, error, processing, or disabled states.
- Keep labels and actions concise and user-oriented. Make loading, empty, success, validation, and error states visually consistent with Ant Design patterns.
- Do not override Ant Design's internal generated class names or copy its internal styles. Use component props, theme tokens, semantic class names, and small scoped styles for product-specific needs.
- Avoid mixing another component library or icon system into the same experience unless the task explicitly requires it and the inconsistency is documented.
- Existing screens do not need unrelated rewrites. When a screen is touched, keep new UI consistent with Ant Design and migrate nearby custom patterns only when it is safe and within scope.
- If Ant Design is not yet installed, explain the dependency addition before adding it and keep the package version consistent across the lockfile and manifest.

## API Integration

- Keep API calls in `src/api/` or feature-level API modules.
- Use typed request and response helpers.
- Handle network errors and API error responses consistently.
- Do not hard-code backend URLs; use configuration.
- Read `docs/api-guidelines.md` before changing API behavior or frontend API usage.

## Security

- Do not store secrets in frontend code.
- Treat all user input as untrusted.
- Avoid rendering untrusted HTML.
- Do not leak tokens, personal data, or sensitive business data through logs or client-side errors.
- Read `docs/security-guidelines.md` when touching authentication, authorization, tokens, tenant isolation, or sensitive data.

## Accessibility And UX

- Use semantic HTML and accessible form controls.
- Ensure interactive elements are keyboard usable.
- Provide clear feedback for loading, errors, empty states, and successful actions.
- Keep visible text concise and user-oriented.
- Avoid UI behavior that depends on hidden timing assumptions.

## Testing

- Add tests for important user interactions and state transitions.
- Test loading, empty, success, and error states for critical screens.
- Prefer behavior-focused tests over implementation-detail tests.
- Add regression tests for bug fixes when practical.
- Read `docs/testing-expectations.md` before adding or changing test strategy.

## Validation

Before completing frontend changes, run relevant commands when available:

```bash
cd frontend
npm run typecheck
npm run lint
npm test
npm run build
```

If the project uses a central validation script, prefer:

```bash
./scripts/verify.sh
```

If validation commands are not configured, state that clearly instead of claiming they passed.
