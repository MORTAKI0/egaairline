# Frontend Guide (Angular Feature Architecture)

## Purpose
Use this guide for frontend implementation and refactoring in EGAairline.

## Stack and Identity
- Framework: Angular with standalone components.
- Architecture: feature-based structure.
- Business forms: reactive forms.
- Auth handling: route guards + interceptor-driven token injection.

## Required Structure
- Keep app organized by `core`, `shared`, and `features`.
- Keep each feature with clear folders for pages/components/models/data-access/routes.
- Keep `shared` limited to reusable, cross-feature items.

## Component Rules
- Use standalone components only.
- Keep page/smart components responsible for orchestration and state.
- Keep presentational components pure (inputs/outputs only).
- Do not call HTTP directly from UI/presentational components.

## Routing and Guards
- Define route ownership per feature.
- Guard protected routes with auth guard.
- Guard privileged/admin routes with role-aware guard.
- Keep fallback/redirect behavior explicit.

## Interceptor and Auth State
- Inject JWT token through a single auth interceptor.
- Keep token/session state in auth state service.
- Avoid duplicating authorization header logic in each API service.

## Data-Access and Models
- Use one API service per feature for HTTP calls.
- Keep models typed and explicit; avoid `any`.
- Keep model fields aligned with backend response DTOs.

## Forms and Validation
- Use reactive forms for business flows.
- Keep client-side validation for fast feedback.
- Keep backend as the source of enforcement for final validation.

## Environment Rules
- Read base API URL from environment configuration.
- Do not hardcode API URLs in feature code.

## Frontend Smells to Reject
- NgModule-based declarations for new feature UI.
- Cross-feature business logic in shared without reuse justification.
- HTTP calls directly in presentational components.
- Untyped response handling.
- Missing guards on protected route trees.