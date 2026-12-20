# Buyer Cabinet - Agent Instructions

## Purpose and Stage

`buyer-cabinet` is a standalone web prototype of a buyer-facing order cabinet.

Current stage: **architecture accepted, pre-implementation**. The frontend stack and layered architecture are recorded in [ADR-0001](docs/adr/0001-frontend-stack-and-architecture.md) and the MVP roadmap in [plan.md](docs/specs/001-buyer-cabinet-mvp/plan.md), while `src/`, `tests/`, and `package.json` are not yet populated. Do not invent commands, versions, or passing runtime checks until the application scaffold is implemented and verified.

## Technical Guide

Read `.agents/skills/project-guide/SKILL.md` and its required references for repository structure, stage boundaries, and technical conventions before designing or editing project artifacts.

## Repository Structure

| Path | Responsibility |
| --- | --- |
| `src/` | Product source code (`Vue 3.5 + Vite 8 + TypeScript + @nuxt/ui v4`, planned per ADR-0001) |
| `tests/` | Automated unit and component tests (`Vitest`, planned per ADR-0001) |
| `scripts/` | Local build and static deployment scripts |
| `docs/specs/<NNN-feature>/` | Feature specifications and implementation plans |
| `docs/adr/` | Architecture decision records (accepted records are immutable) |
| `.agents/skills/project-guide/` | Public technical guide for contributors and agents |

## Working Boundaries

- **Secrets and personal data:** keep credentials, tokens, `.env` files (except `.env.example`), and real third-party personal data out of Git and out of tracked fixtures. Use synthetic sample data only.
- **Commits and publication:** do not create commits, push to remotes, or publish external artifacts without explicit approval.
- **Commit hygiene:** use Conventional Commits (`<type>(<scope>): <description>`).
- **Verification:** run build, lint, typecheck, and test checks locally once the scaffold exists; do not configure or trigger automated remote CI workflows unless explicitly authorized.
- **Self-contained scope:** keep all tracked code, docs, and sample data product-focused, neutral, and self-contained.
