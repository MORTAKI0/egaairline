# Backend API Contract Guide

## Purpose
Use this guide when exposing or changing backend HTTP contracts that frontend consumes.

## Contract Ownership and Alignment
- Treat backend DTOs as the published contract.
- Keep frontend models aligned with backend DTO field names and types.
- Use camelCase JSON field names consistently.

## Route and Versioning Rules
- Version all routes under `/api/v1`.
- Keep module base paths stable and explicit (`/auth`, `/flights`, `/bookings`, `/passengers`).

## Status Code Rules
- `200` for successful reads.
- `201` for successful creates.
- `204` for successful actions without response body.
- `400` for validation failures.
- `401` for missing/invalid token.
- `403` for insufficient role/permission.
- `404` for not-found resources.
- `409` or `422` for business-rule conflicts.
- `500` only for unexpected server failures.

## Error Response Shape
Return consistent error payloads with these fields:
- `status`
- `error`
- `message`
- `path`
- `timestamp`
- `errors` (for field-level validation maps)

## Validation and Exception Handling
- Validate request DTOs at API boundary.
- Handle expected failures through centralized exception mapping.
- Do not leak stack traces or internals to clients.

## Security and Configuration Cross-Cutting Rules
- Keep JWT secrets and sensitive config in environment variables.
- Do not hardcode credentials.
- Keep CORS limited to allowed frontend origins.

## Shared-Boundary Rule
- Put only truly shared cross-module types/handlers in shared.
- Keep feature-specific contracts and logic in feature modules.