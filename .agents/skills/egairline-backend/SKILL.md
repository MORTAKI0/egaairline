---
name: egairline-backend
description: Use for Spring Boot backend work in EGAairline including modular monolith module changes, controllers, application services, domain classes, repositories, JPA persistence, JWT/security, validation, DTO mapping, and Flyway migrations. Trigger for backend implementation, refactoring, or review tasks; do not use for Angular UI implementation.
---

# EGAairline Backend Skill

Follow this workflow:
1. Read `references/backend-guide.md` for architecture and backend implementation rules.
2. Read `references/database-guide.md` before any JPA/entity/repository/migration work.
3. Read `references/api-contract-guide.md` for backend HTTP contract and cross-stack alignment.

Apply these constraints on every backend task:
- Preserve modular monolith boundaries and package ownership by module.
- Enforce flow: `web -> application -> domain`; infrastructure implements domain contracts.
- Keep business logic out of controllers and repositories.
- Expose DTOs only; never expose JPA entities in API responses.
- Use environment variables for secrets and sensitive configuration.
- Use plain `Long` foreign keys across module boundaries; do not use cross-module JPA joins.

When finishing, summarize changed files and explain architectural fit.