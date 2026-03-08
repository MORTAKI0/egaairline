# Backend Guide (Spring Boot Modular Monolith)

## Purpose
Use this guide for backend implementation and refactoring in EGAairline.

## Stack and Identity
- Framework: Spring Boot
- Architecture: modular monolith
- Root package: `com.egairline`
- Core modules: `auth`, `flight`, `booking`, `passenger`, `shared`
- Security: Spring Security + JWT
- Persistence: Spring Data JPA

## Required Module Shape
Keep each module split by layer:
- `domain`: models, repository contracts, domain exceptions
- `application`: use-case services and internal app DTOs when needed
- `infrastructure`: persistence adapters and technical implementation details
- `web`: controllers, request/response DTOs, web mappers

## Dependency and Boundary Rules
- Enforce `web -> application -> domain`.
- Let infrastructure implement domain repository contracts.
- Keep domain free from HTTP and JPA dependencies.
- Keep shared limited to truly shared technical/common concerns.
- Do not place feature-specific logic in shared.

## Business Logic Placement
- Keep business rules in application services.
- Keep controllers thin: validate input, call service, return response.
- Keep repositories focused on persistence access only.

## API Layer Rules
- Version routes under `/api/v1`.
- Use DTOs for requests and responses.
- Never expose JPA entities directly.
- Apply `@Valid` on request bodies and enforce explicit HTTP status behavior.

## Security Rules
- Use JWT for stateless auth.
- Keep secrets in environment variables (for example: DB and JWT secrets).
- Protect endpoints with role-aware authorization.
- Avoid logging secrets, raw tokens, or sensitive payloads.

## Configuration Rules
- Use environment-driven configuration for sensitive values.
- Use production-safe JPA settings (`validate` in production-like profiles).
- Keep development-only settings scoped to development profiles.

## Common Pitfalls to Reject
- Business logic in controllers or repositories.
- Domain classes annotated as JPA entities in strict layered separation.
- API responses built from persistence entities.
- Hardcoded credentials or secrets.
- Shared module used as a feature dump.