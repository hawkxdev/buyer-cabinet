---
name: project-guide
description: >
  Public technical guide for buyer-cabinet structure, stage boundaries, and
  design-to-implementation conventions. WHEN: buyer-cabinet structure,
  repository layout, stage boundaries, specs and ADR placement, структура
  проекта buyer-cabinet, гайд проекта, куда класть код и спецификации.
  WHEN NOT: general Git commands, generic README authoring guidelines, or
  repository administration.
allowed-tools: [Read, Grep, Glob, Bash]
---

# Project Guide

## Role

Answer technical questions about how `buyer-cabinet` is organized, what is currently implemented, and where public specifications, architecture decisions, source code, tests, and verification scripts belong.

## Degrees of Freedom: MEDIUM

## Project Boundaries and Layering

`buyer-cabinet` is a standalone buyer-facing B2B order request portal implemented on `Vue 3.5 + Vite 8 + TypeScript 6 + Tailwind CSS v4 + @nuxt/ui v4 + Pinia 4 + Vue Router 5 + @tanstack/vue-table v8 + Zod 4 + Vitest 5`.

Keep these four architectural areas clearly separated:

1. **Specifications and plans (`docs/specs/001-buyer-cabinet-mvp/`):** `plan.md` and `frontend-quality-bar.md` hold functional requirements, visual/a11y standards, and staged delivery status.
2. **Architecture decisions (`docs/adr/`):** record accepted technical choices (`0001-frontend-stack-and-architecture.md`). Once accepted, do not rewrite history; supersede with a new ADR.
3. **Layered application code (`src/`):**
   - `src/domain/`: pure types (`orderTypes.ts`), `Zod` schemas (`schemas.ts`), integer kopeck arithmetic (`money.ts`), date formatting (`dateFormat.ts`), and two-axis status presentation (`orderStatus.ts`).
   - `src/data/`: synthetic request fixture (`seedOrder.json`), 5 interactive scenario presets (`scenarioPresets.ts`), and `Zod`-validated adapter (`datasetAdapter.ts`).
   - `src/services/`: async `OrderRepository` interface and `LocalStorageOrderRepository` (`orderRepository.ts`).
   - `src/stores/`, `src/components/`, `src/pages/`, `src/i18n/`: Pinia stores, thin UI components (`layout/`, `order/`), file-based routes (`/`, `/documents`, `/requisites`, `[...path].vue`), and bilingual `RU / EN` messages.
4. **Tests and local delivery scripts (`tests/`, `scripts/`):** unit/component tests (`tests/domain/`, `tests/services/`, `tests/components/`, `tests/i18n/`, `tests/smoke/`) and reproducible static deploy script (`scripts/deploy-pages.mjs`).

## Verified Local Checks

Run from repository root (`npm ci` first if `node_modules/` is absent):

- `npm run lint`
- `npm run typecheck`
- `npm run test:run`
- `npm run build`
- `npm run preview`
- `npm run deploy:pages:dry`

## Project Knowledge

Read [the knowledge index](references/kb-index.md) for the public files that own these rules, accepted ADRs, specifications, and entrypoints.

## Knowledge Upkeep

When specifications, ADRs, `package.json` scripts, `src/` module boundaries, or `AGENTS.md` change, compare this guide and `references/kb-index.md` against the actual files even if the guide has no diff. Link back to public owners instead of duplicating full specifications or instructions.

## Harness Enhancements

Use available file-reading and search tools to inspect repository files directly and confirm exact paths, exports, and scripts before reporting them.
