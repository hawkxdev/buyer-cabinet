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

Answer technical questions about how `buyer-cabinet` is organized, what is currently decided versus implemented, and where public specifications, architecture decisions, source code, and checks belong.

## Degrees of Freedom: MEDIUM

## Project Boundaries and Stage Model

`buyer-cabinet` is a standalone buyer-facing web cabinet prototype focused on order visibility, status progression, documents, and customer interactions. At the current pre-implementation stage, the repository contains the foundation and accepted architecture documents, without runnable application code yet:

- **Implemented now:** repository structure (`src/`, `tests/`, `scripts/`, `docs/specs/`, `docs/adr/`), accepted stack and architecture decision (`docs/adr/0001-frontend-stack-and-architecture.md`), MVP implementation plan (`docs/specs/001-buyer-cabinet-mvp/plan.md`), shared public instructions (`AGENTS.md`), and ignore rules (`.gitignore`).
- **Planned for implementation:** `Vue 3.5 + Vite 8 + TypeScript 6 + Tailwind CSS v4 + @nuxt/ui v4 + Pinia 4 + Zod 4 + Vitest 5` application code in `src/`, automated tests in `tests/`, and static deployment script in `scripts/deploy-pages.mjs`.

Distinguish these three areas in every document and task:

1. **Specifications and plans (`docs/specs/<NNN-feature>/`):** capture functional requirements, dataset contracts, and staged implementation plans before coding.
2. **Architecture decisions (`docs/adr/`):** record concrete technical choices (stack, layered repository boundary, static hosting) with context and trade-offs. Once accepted, do not rewrite history; supersede with a new ADR.
3. **Product code and checks (`src/`, `tests/`, `scripts/`):** hold runnable application code, synthetic sample data, automated tests, and build/deploy scripts once Stage 1A is implemented.

No stack-specific install, lint, or test commands are executable yet because `package.json` is created in Stage 1A. Once implemented, record verified commands with prerequisites and working directory in `AGENTS.md` and `README.md`, then update this guide to cover actual component boundaries and test entrypoints.

## Project Knowledge

Read [the knowledge index](references/kb-index.md) for the public files that own these rules, accepted ADRs, and implementation plans.

## Knowledge Upkeep

When specifications, ADRs, stack configuration, or `AGENTS.md` change, compare this guide and `references/kb-index.md` against the actual files even if the guide has no diff. Keep concrete technical distinctions and reading cues here; link back to public owners instead of duplicating full specifications or instructions.

## Harness Enhancements

Use available file-reading and search tools to inspect repository files directly. If a planned directory (`src/`, `tests/`, `scripts/`) is empty, treat it as unpopulated rather than inferring missing configuration.
