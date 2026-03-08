# Database Guide (JPA and Migrations)

## Purpose
Use this guide before changing JPA entities, repositories, or schema migrations.

## Persistence Context
- Use one relational database for the modular monolith.
- Manage schema with Flyway migrations.
- Keep `ddl-auto` profile-aware (`update` in dev, `validate` in production-like environments).

## Ownership and Modular Boundaries
- Each backend module owns its tables.
- Do not implement cross-module JPA entity associations.
- For cross-module references, store plain `Long` foreign-key IDs.
- Resolve cross-module data at application-service level, not by ORM joins.

## Entity Rules
- Use snake_case table and column naming.
- Use explicit nullability and constraints.
- Store enums with `EnumType.STRING`.
- Keep required indexes on high-traffic lookup columns.

## Repository Rules
- Keep repositories as persistence abstractions and query methods.
- Prefer derived query methods for straightforward lookups.
- Use custom `@Query` only when the method form is unclear or insufficient.
- Do not put business decisions in repository code.

## Transaction Rules
- Keep transaction boundaries at application service methods.
- Use `@Transactional(readOnly = true)` for query-only paths.
- Do not silently swallow exceptions inside transactional flows.

## Flyway Rules
- Place migrations under `src/main/resources/db/migration`.
- Use naming format: `V{version}__{description}.sql`.
- Never edit a migration that has already run.
- Add new migrations for all schema changes.
- Keep migrations focused and test on clean database state.

## Mapping Rules
- Map between domain models and JPA entities in infrastructure adapters.
- Keep API DTO mapping separate from JPA mapping.

## Persistence Smells to Reject
- Cross-module `@ManyToOne` joins.
- `EnumType.ORDINAL` storage.
- Transaction logic in controllers.
- Returning JPA entities from API endpoints.
- Missing indexes on frequently-filtered foreign-key columns.