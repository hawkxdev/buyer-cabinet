# Buyer Cabinet

[Русская версия](README.ru.md)

Web prototype of a buyer cabinet for viewing orders, tracking order status transitions, inspecting documents, and handling customer-facing order workflows.

## Project Stage

Architecture and the MVP roadmap are defined, while application implementation in `src/` has not started yet:
- Accepted stack and architecture: [ADR-0001](docs/adr/0001-frontend-stack-and-architecture.md) (`Vue 3.5`, `Vite 8`, `TypeScript 6`, `Tailwind CSS v4`, `@nuxt/ui v4`, `Pinia 4`, `Zod 4`, `Vitest 5`, static SPA).
- Implementation plan: [001-buyer-cabinet-mvp/plan.md](docs/specs/001-buyer-cabinet-mvp/plan.md).

This document will be updated with verified install, build, test, and live demo details once the application scaffold is implemented.

## Repository Layout

| Path | Purpose |
| --- | --- |
| `src/` | Application source code (planned) |
| `tests/` | Automated tests (planned) |
| `scripts/` | Build and static deployment scripts (planned) |
| `docs/specs/` | Feature specifications and implementation plans |
| `docs/adr/` | Architecture decision records |

## Getting Started

No runtime, dependency installation, or build commands are executable yet because `package.json` has not been created. Check back after Stage 1A lands in `src/`.

## License

Distributed under the [MIT License](LICENSE). Copyright (c) 2026 hawkxdev.
