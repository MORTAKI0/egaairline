# EGAairline Flight Backend Module

## Purpose

The Flight module provides the phase-one backend foundation for managing and browsing flights inside the EGAairline Spring Boot modular monolith.

Its goal is to establish a clean and test-validated flight catalog module that supports administrative flight management and public flight discovery before later work begins on Booking and deeper airline operations logic.

## Current scope

The current phase-one Flight module includes:

- flight creation for administrators
- flight update for administrators
- flight deletion for administrators
- flight listing
- flight details retrieval
- flight search by origin, destination, and departure date
- request and business validation rules
- admin-only protection for write endpoints
- service, persistence, and integration/security tests

The following items are intentionally out of scope in phase one:

- booking integration
- seat maps
- aircraft management
- airport ownership and airport module integration
- pricing engine logic
- delay/status updates from external providers
- multi-leg journey support
- airline operations workflows

## High-level backend flow

The Flight module follows the modular-monolith layering used by the backend:

`web -> application -> domain`

with `infrastructure` implementing domain contracts.

At runtime, the flow is:

1. `FlightController` receives an HTTP request under `/api/v1/flights`.
2. Request DTOs validate input at the API boundary.
3. `FlightService` executes the use case and enforces business validation.
4. `FlightRepository` is used as the application-facing persistence contract.
5. `JpaFlightRepositoryAdapter` delegates to Spring Data JPA through `FlightJpaRepository`.
6. The application returns `FlightView`, which the controller maps to `FlightResponse`.
7. `FlightExceptionHandler` maps expected module-local errors to HTTP responses.

## Backend Flight module documentation

### backend purpose

The backend purpose of the Flight module is to expose a searchable and manageable flight catalog while keeping business rules localized to the module and aligned with existing Auth module conventions.

For phase one, the module is intentionally simple:

- one flight entity model
- one status enum
- one application service
- one repository contract and JPA adapter
- one REST controller
- one module-local exception handler

This keeps the module easy to reason about and appropriate for the current stage of the system.

### package structure

The module lives under:

```text
com.egairline.flight
├── application
│   ├── command
│   ├── exception
│   └── model
├── domain
├── infrastructure
│   └── persistence
└── web
    └── dto
```

Main implementation files:

- `domain`
  - `Flight`
  - `FlightStatus`
  - `FlightRepository`
- `application`
  - `FlightService`
  - `CreateFlightCommand`
  - `UpdateFlightCommand`
  - `FlightView`
  - `FlightSearchCriteria`
  - `FlightNotFoundException`
  - `InvalidFlightDataException`
- `infrastructure.persistence`
  - `FlightJpaRepository`
  - `JpaFlightRepositoryAdapter`
- `web`
  - `FlightController`
  - `FlightExceptionHandler`
  - `CreateFlightRequest`
  - `UpdateFlightRequest`
  - `FlightResponse`
  - `ErrorResponse`

### domain layer

The domain layer contains the core flight model and repository contract.

#### `Flight`

`Flight` represents the phase-one flight record with these fields:

- `id`
- `flightNumber`
- `origin`
- `destination`
- `departureTime`
- `arrivalTime`
- `price`
- `availableSeats`
- `status`

The entity also defines table and index metadata for the generated `flights` table.

#### `FlightStatus`

Phase-one statuses are:

- `SCHEDULED`
- `DELAYED`
- `CANCELLED`

This is intentionally limited and matches the current module scope.

#### `FlightRepository`

The repository contract exposes the operations required by the application service:

- `save`
- `findById`
- `findAll`
- `delete`
- `search(origin, destination, date)`

The contract is intentionally narrow and supports the current CRUD and search use cases without introducing unnecessary abstraction.

### application layer

The application layer contains use-case orchestration and business validation.

#### `FlightService`

`FlightService` is the main application service for the module. It is responsible for:

- creating flights
- updating flights
- deleting flights
- retrieving a flight by id
- listing flights
- searching flights
- validating business rules before persistence

Business validation handled in the service includes:

- required `flightNumber`
- required `origin`
- required `destination`
- `origin` and `destination` must be different
- required `departureTime`
- required `arrivalTime`
- `departureTime` must be before `arrivalTime`
- required `price`
- `price >= 0`
- required `availableSeats`
- `availableSeats >= 0`
- required `status`

The service also normalizes `flightNumber`, `origin`, and `destination` to uppercase for consistency.

#### commands and models

The application layer uses explicit command and view types:

- `CreateFlightCommand`
- `UpdateFlightCommand`
- `FlightView`
- `FlightSearchCriteria`

This keeps web DTOs separate from service inputs and keeps API mapping concerns out of the application layer.

#### exceptions

The module defines focused application exceptions:

- `FlightNotFoundException`
- `InvalidFlightDataException`

This keeps expected error cases explicit and easy to map at the web layer.

### infrastructure layer

The infrastructure layer contains persistence-specific implementations only.

#### `FlightJpaRepository`

`FlightJpaRepository` extends Spring Data JPA and provides:

- ordered flight listing by departure time
- a search query that filters by optional `origin`, `destination`, and a date range derived from the requested departure date

The query is appropriate for phase one because it is simple, readable, and directly supports the public search use case.

#### `JpaFlightRepositoryAdapter`

`JpaFlightRepositoryAdapter` implements `FlightRepository` and translates the domain-facing contract into JPA calls.

Responsibilities include:

- saving `Flight`
- fetching by id
- ordered listing
- deletion
- converting a `LocalDate` search input into start/end `LocalDateTime` boundaries for same-day filtering

The adapter stays focused on persistence and does not contain business rules.

### web layer

The web layer contains HTTP-only concerns.

#### `FlightController`

`FlightController` exposes these endpoints:

- `GET /api/v1/flights`
- `GET /api/v1/flights/{id}`
- `GET /api/v1/flights/search`
- `POST /api/v1/flights`
- `PUT /api/v1/flights/{id}`
- `DELETE /api/v1/flights/{id}`

Controller responsibilities are intentionally thin:

- receive requests
- validate request DTOs
- pass commands to `FlightService`
- map `FlightView` to `FlightResponse`
- return appropriate HTTP status codes

#### request and response DTOs

The module uses dedicated DTOs:

- `CreateFlightRequest`
- `UpdateFlightRequest`
- `FlightResponse`
- `ErrorResponse`

This keeps JPA entities out of the API boundary and aligns with the backend contract style already used in Auth.

#### `FlightExceptionHandler`

`FlightExceptionHandler` provides module-local exception mapping for:

- not found errors
- business validation errors
- bean validation errors
- unreadable request body errors

This keeps controller code clean and makes HTTP behavior predictable for expected failures.

## API contract

### routes

All Flight endpoints are versioned under `/api/v1`.

#### read endpoints

- `GET /api/v1/flights`
- `GET /api/v1/flights/{id}`
- `GET /api/v1/flights/search?origin=CASABLANCA&destination=PARIS&date=2026-04-15`

#### write endpoints

- `POST /api/v1/flights`
- `PUT /api/v1/flights/{id}`
- `DELETE /api/v1/flights/{id}`

### response behavior

Current HTTP behavior:

- `200 OK` for successful reads and updates
- `201 Created` for successful flight creation
- `204 No Content` for successful deletion
- `400 Bad Request` for request or business validation failures
- `401 Unauthorized` for unauthenticated protected writes
- `403 Forbidden` for authenticated non-admin write attempts
- `404 Not Found` when a flight id does not exist

### response shape

`FlightResponse` includes:

- `id`
- `flightNumber`
- `origin`
- `destination`
- `departureTime`
- `arrivalTime`
- `price`
- `availableSeats`
- `status`

The module currently uses a simple error payload:

```json
{
  "code": "INVALID_FLIGHT_DATA",
  "message": "Origin and destination must be different"
}
```

This matches the existing Auth style, which is appropriate for current project consistency.

## security rules

Flight security uses the existing Auth and JWT foundation.

Configured access rules are:

### public read access

- `GET /api/v1/flights`
- `GET /api/v1/flights/{id}`
- `GET /api/v1/flights/search`

### admin-only write access

- `POST /api/v1/flights`
- `PUT /api/v1/flights/{id}`
- `DELETE /api/v1/flights/{id}`

This means:

- unauthenticated users can browse and search flights
- authenticated `CLIENT` users can browse and search flights
- only authenticated `ADMIN` users can create, update, or delete flights

The module relies on the shared security configuration already used by the backend and extends it with Flight-specific route rules.

## configuration and persistence notes

The Flight module currently follows the project’s active persistence strategy:

- Spring Data JPA
- PostgreSQL for local runtime
- H2 for tests
- schema generation through JPA configuration rather than Flyway

### current persistence notes

- the `flights` table is generated from the JPA-mapped `Flight` entity
- enum storage uses string values
- indexes are defined for departure time and combined origin/destination/departure filtering
- search uses date boundaries generated from the requested `LocalDate`

### non-blocking caveats

- The project is still using `spring.jpa.hibernate.ddl-auto=update` rather than migrations.
- `Flight` currently carries JPA annotations directly in the module domain package, which mirrors existing Auth conventions even though a stricter layered model would separate pure domain from persistence entities.

These are acceptable for the current phase-one freeze because they are consistent with the existing backend baseline and do not block the delivered functionality.

## testing and validation

The Flight module was validated through automated tests and backend build checks.

### test coverage

#### application tests

`FlightServiceTest` covers:

- create success
- create invalid data
- update success
- update missing flight
- delete missing flight
- search behavior

#### persistence tests

`JpaFlightRepositoryAdapterTest` covers:

- save and find by id
- ordered list behavior
- search by origin, destination, and date

#### integration and security tests

`FlightIntegrationTest` covers:

- public list, details, and search
- unauthenticated write rejection
- non-admin write rejection
- admin create, update, and delete
- validation failure response behavior

### validation commands

The module was validated with:

```powershell
.\mvnw.cmd test -q
.\mvnw.cmd -q package -DskipTests
```

Both commands completed successfully on the validated implementation state.

## Issues encountered and resolved

### 1. environment validation command setup

The local Maven wrapper required a valid `JAVA_HOME` on Windows before the validation commands could run successfully.

This was resolved by setting `JAVA_HOME` to the installed JDK path before running the backend checks.

### 2. security integration for write operations

The module needed to fit into the existing Auth-based role system instead of creating separate authorization logic.

This was resolved by extending the existing Spring Security configuration so Flight read endpoints are public and write endpoints require `ADMIN`.

### 3. persistence direction

The backend guidance recommends migration-based schema management, but the current codebase baseline still uses JPA schema generation.

For phase one, the implementation stayed aligned with the existing project baseline rather than introducing a partial Flyway migration strategy only for Flight.

## Freeze status

The Flight backend module is **ready to freeze for phase one**.

Review and validation confirmed that:

- the module structure is clean and understandable
- required phase-one endpoints are implemented
- validation rules are enforced
- write security is correctly restricted to admins
- read access is available as planned
- tests pass
- backend packaging succeeds

No blocking issue was identified for the phase-one freeze decision.

## Acceptable phase-one tradeoffs

The following tradeoffs are currently acceptable:

- keeping the module intentionally focused on CRUD and search only
- using a simple status enum with three values
- using module-local error payloads consistent with Auth instead of a larger cross-project error contract
- keeping JPA annotations on the `Flight` model inside the current domain package
- staying on JPA-managed schema updates instead of introducing Flyway mid-phase

These choices keep the module small, maintainable, and aligned with the current maturity level of the backend.

## Final summary

The EGAairline Flight backend module now provides a complete phase-one flight catalog foundation inside the Spring Boot modular monolith.

It supports:

- administrator flight creation, update, and deletion
- public flight listing
- public flight details retrieval
- public flight search by origin, destination, and date

The implementation follows the existing module structure, integrates correctly with Auth-based security, passes automated validation, and is considered ready to freeze for phase one.
