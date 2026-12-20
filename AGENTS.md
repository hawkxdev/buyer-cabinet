# Buyer Cabinet - Agent Instructions

## Purpose and Stage

`buyer-cabinet` is a standalone web prototype of a buyer-facing order cabinet.

Current stage: **pre-implementation preparation**. No application code, dependency manifest, build script, test runner, or deployment pipeline exists yet. Do not invent commands, versions, or passing runtime checks. Label planned choices as proposed until implemented and verified.

## Technical Guide

Read `.agents/skills/project-guide/SKILL.md` and its required references for repository structure, stage boundaries, and technical conventions before designing or editing project artifacts.

## Repository Structure

| Path | Responsibility |
| --- | --- |
| `src/` | Product source code (stack to be selected after requirements are finalized) |
| `tests/` | Automated tests matching the selected stack |
| `scripts/` | Local utility and quality-check scripts |
| `docs/specs/<NNN-feature>/` | Feature specifications, plans, and task checklists |
| `docs/adr/` | Architecture decision records (accepted records are immutable) |
| `.agents/skills/project-guide/` | Public technical guide for contributors and agents |

## Working Boundaries

- **Secrets and personal data:** keep credentials, tokens, `.env` files (except `.env.example`), and real third-party personal data out of Git and out of tracked fixtures. Use synthetic sample data only.
- **Commits and publication:** do not create commits, push to remotes, or publish external artifacts without explicit owner approval.
- **Commit hygiene:** use Conventional Commits (`<type>(<scope>): <description>`) for subsequent commits (the initial project commit uses the owner-approved single-line message), and omit AI attribution trailers.
- **Verification:** run build, lint, and test checks locally once the stack is chosen; do not configure or trigger automated remote CI workflows unless explicitly authorized.
- **Neutrality:** keep all tracked code, docs, and sample data product-focused and self-contained without references to external private systems or hiring context.
