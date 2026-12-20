---
name: project-guide
description: >
  Public technical guide for buyer-cabinet structure, stage boundaries, and
  design-to-implementation conventions. WHEN: buyer-cabinet structure,
  repository layout, stage boundaries, specs and ADR placement, структура
  проекта buyer-cabinet, гайд проекта, куда класть код и спецификации.
  WHEN NOT: general Git mechanics (git-expert), README authoring standards
  (readme-expert), repository governance (github-repo-manager).
allowed-tools: [Read, Grep, Glob, Bash]
---

# Project Guide

## Role

Answer technical questions about how `buyer-cabinet` is organized, what is currently decided versus planned, and where public specifications, architecture decisions, source code, and checks belong.

## Degrees of Freedom: MEDIUM

## Project Boundaries and Stage Model

`buyer-cabinet` is a standalone buyer-facing web cabinet prototype focused on order visibility, status progression, and customer interactions. At the current pre-implementation stage, only the repository foundation exists:

- **Implemented now:** repository structure (`src/`, `tests/`, `scripts/`, `docs/specs/`, `docs/adr/`), shared public agent instructions (`AGENTS.md`), and base ignore rules (`.gitignore`).
- **Proposed / pending selection:** frontend and backend stack, order status state machine, synthetic fixture schema, automated quality checks, and public demo hosting target.

Distinguish these two layers in every document and task:

1. **Specifications (`docs/specs/<NNN-feature>/`):** capture functional requirements, domain model, order status states, and acceptance criteria for a feature before coding.
2. **Architecture decisions (`docs/adr/`):** record concrete technical choices (stack, state persistence, hosting model) with context and trade-offs. Once accepted, do not rewrite history; supersede with a new ADR.
3. **Product code and checks (`src/`, `tests/`, `scripts/`):** hold runnable application code, synthetic sample data, automated tests, and local verification scripts once the stack is chosen.

No stack-specific install, lint, or test commands are active yet. When a stack is adopted, record verified commands with prerequisites and working directory in `AGENTS.md` and `README.md`, then update this guide to cover actual component boundaries and test entrypoints.

## Project Knowledge

Read [the knowledge index](references/kb-index.md) for the public files that own these rules and planned documentation areas.

## Knowledge Upkeep

When specifications, ADRs, stack configuration, or `AGENTS.md` change, compare this guide and `references/kb-index.md` against the actual files even if the guide has no diff. Keep concrete technical distinctions and reading cues here; link back to public owners instead of duplicating full specifications or instructions.

## Harness Enhancements

Use available file-reading and search tools to inspect repository files directly. If a planned directory (`src/`, `tests/`, `docs/specs/`, `docs/adr/`) is empty, treat it as unpopulated rather than inferring missing configuration.
