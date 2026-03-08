---
name: egairline-frontend
description: Use for Angular frontend work in EGAairline including feature pages, standalone components, routes, guards, interceptors, typed models, reactive forms, and feature data-access services. Trigger for frontend implementation or refactoring; do not use for Spring Boot backend implementation.
---

# EGAairline Frontend Skill

Follow this workflow:
1. Read `references/frontend-guide.md` for Angular architecture and implementation rules.
2. Read `references/api-contract-guide.md` for frontend/backend contract alignment.

Apply these constraints on every frontend task:
- Use standalone components only.
- Keep a feature-based structure with clear routing and ownership.
- Protect private routes with guards and enforce role checks where needed.
- Inject JWT through an interceptor; do not duplicate token logic per service.
- Keep HTTP access in feature data-access services, not UI/presentational components.
- Use reactive forms for business forms.
- Use environment-based API URLs.
- Keep frontend model fields aligned with backend DTO fields.

When finishing, summarize changed files and explain alignment with project rules.