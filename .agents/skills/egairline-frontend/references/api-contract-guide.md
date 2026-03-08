# Frontend API Contract Guide

## Purpose
Use this guide when consuming backend APIs from Angular features.

## Contract Alignment Rules
- Mirror backend DTO fields exactly in frontend models.
- Keep field names camelCase and unchanged across backend JSON and frontend types.
- Treat backend response DTOs as the canonical response contract.

## URL and Versioning Rules
- Consume versioned endpoints under `/api/v1`.
- Build feature URLs from environment API base URL.
- Avoid hardcoded domain or route prefixes in components.

## Status and Error Handling
- Handle key status classes intentionally (`400`, `401`, `403`, `404`, `409/422`, `500`).
- Keep user-facing error messages consistent and safe.
- Handle auth failures centrally (for example: clear auth state and redirect on `401`).

## Interceptor Rule
- Inject token in one auth interceptor.
- Do not duplicate token header wiring per API service.

## Validation and Form Flow
- Use frontend validation for immediate feedback.
- Assume backend validation is authoritative.
- Keep form models and request DTO models explicit and typed.

## Security and Shared Boundaries
- Avoid logging tokens or sensitive data.
- Keep auth/session concerns in core auth state.
- Keep `shared` for truly reusable pieces only; keep feature-specific logic in feature folders.