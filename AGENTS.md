# EGAairline Agent Instructions

EGAairline uses a modular-monolith Spring Boot backend and a feature-based Angular frontend.

## Scope
- Use repo-local skills from `.agents/skills/`.
- Keep backend and frontend work separated by module/feature boundaries.

## Architecture Rules
- Preserve modular boundaries across backend modules and frontend features.
- Keep backend dependency flow as `web -> application -> domain`; infrastructure implements domain contracts.
- Do not place business logic in backend controllers, backend repositories, or Angular UI/presentational components.
- Keep backend and frontend API contracts aligned at all times (routes, status behavior, and field names).

## Delivery Rule
- End each task with a concise summary of changed files and how the changes fit project architecture.