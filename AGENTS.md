# Buyer Cabinet - Agent Instructions

## Purpose and Stage

`buyer-cabinet` is a standalone web prototype of a buyer-facing order cabinet.

Current stage: **MVP implemented (local checks passing)**. The application scaffold, domain model, UI views, tests, and local GitHub Pages build/publish script are implemented under `src/`, `tests/`, and `scripts/deploy-pages.mjs` per [ADR-0001](docs/adr/0001-frontend-stack-and-architecture.md) and [plan.md](docs/specs/001-buyer-cabinet-mvp/plan.md).

## Technical Guide

Read `.agents/skills/project-guide/SKILL.md` and its required references for repository structure, stage boundaries, and technical conventions before designing or editing project artifacts.

## Repository Structure

| Path | Responsibility |
| --- | --- |
| `src/` | Product source code (`Vue 3.5 + Vite 8 + TypeScript 6 + Tailwind CSS v4 + @nuxt/ui v4 + Pinia 4 + Zod 4`) |
| `tests/` | Automated unit and component tests (`Vitest 5` + `@vue/test-utils` + `happy-dom`) |
| `public/` | Static assets (`logo.svg`, `og-card.svg`, `manifest.webmanifest`, `documents/invoice-demo.pdf`) |
| `scripts/deploy-pages.mjs` | Self-contained local build and orphan `gh-pages` static publish script (`--dry-run` supported) |
| `docs/specs/001-buyer-cabinet-mvp/` | MVP feature specification (`plan.md`, `frontend-quality-bar.md`) |
| `docs/adr/` | Architecture decision records (accepted records are immutable) |
| `.agents/skills/project-guide/` | Public technical guide for contributors and agents |

## Verified Local Commands

Run from repository root after `npm ci`:

- `npm run lint` — ESLint 10 (`@nuxt/ui/eslint` semantic token and Vue rules)
- `npm run typecheck` — `vue-tsc -p ./tsconfig.app.json --noEmit`
- `npm run test:run` — Vitest 5 unit and component test suites
- `npm run build` — Vite 8 production build into `dist/`
- `npm run preview` — Local preview server for `dist/`
- `npm run deploy:pages:dry` — Builds with `VITE_BASE_PATH=./`, verifies `dist/` artifacts and local `.woff2` fonts without touching Git remotes

## Working Boundaries

- **Secrets and personal data:** keep credentials, tokens, `.env` files (except `.env.example`), and real third-party personal data out of Git and out of tracked fixtures. Use synthetic sample data only.
- **Commits and publication:** do not create commits, push to remotes, or publish external artifacts without explicit approval.
- **Commit hygiene:** use Conventional Commits (`<type>(<scope>): <description>`).
- **Verification:** run `npm run lint`, `npm run typecheck`, `npm run test:run`, and `npm run build` locally after changes; do not configure or trigger automated remote CI workflows unless explicitly authorized.
- **Self-contained scope:** keep all tracked code, docs, and sample data product-focused, neutral, and self-contained.
