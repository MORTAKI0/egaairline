# EGAairline Review Checklist

Apply checks and report findings under the required groups:
- architecture
- API contract
- security
- persistence
- frontend structure
- shared-boundary misuse

For each finding, label: `must fix`, `should improve`, or `looks good`.

## Architecture
- Controller code is thin and does not contain business rules.
- Repository code contains persistence operations only, not business orchestration.
- Backend flow respects `web -> application -> domain`.
- Domain layer does not depend on HTTP framework types or JPA annotations.
- Infrastructure implements domain contracts rather than leaking infra into domain.

## API Contract
- All backend routes are versioned under `/api/v1`.
- API request/response contracts use DTOs, not JPA entities.
- Frontend model field names align with backend DTO field names.
- Status code behavior is intentional and consistent for success, validation, auth, and not-found flows.
- Error response shape is consistent across endpoints.

## Security
- No hardcoded secrets, keys, or credentials.
- JWT/token handling follows centralized patterns.
- Frontend token is injected through interceptor and managed in auth state.
- Protected routes use guards; role-protected routes enforce role checks.
- Logs do not expose passwords, raw tokens, or sensitive payloads.

## Persistence
- No cross-module JPA joins (`@ManyToOne`) across modular boundaries.
- Cross-module relations use plain `Long` foreign-key IDs.
- Transaction boundaries are in application services.
- Enum storage uses string representation.
- Migration changes are additive and Flyway-friendly (no editing already-run migrations).

## Frontend Structure
- Standalone components are used (no NgModule-based new feature pattern).
- Feature-based folder ownership is preserved.
- HTTP calls live in feature data-access services, not UI/presentational components.
- Reactive forms are used for business forms.
- API base URL comes from environment config.

## Shared-Boundary Misuse
- Shared backend/frontend locations contain only genuinely reusable artifacts.
- Feature-specific logic is not dumped into shared.
- Cross-module coupling is minimized and explicit.