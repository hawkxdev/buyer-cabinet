# Public Knowledge Index

Paths below are relative to the repository root.

| Topic | Owner | When to Read |
| --- | --- | --- |
| Project overview, status model, backend blueprint, and run steps | `README.md`, `README.ru.md` | Starting orientation for human readers or checking stated project scope |
| Shared agent rules, verified commands, and boundaries | `AGENTS.md` | Before making edits, running checks, or proposing commits |
| Tracked ignore rules for environment and build files | `.gitignore` | Before adding environment templates or stack build outputs |
| MVP implementation plan and stage checklist | `docs/specs/001-buyer-cabinet-mvp/plan.md` | Reviewing staged deliverables, risk mitigations, and release checklist |
| Visual, typography, responsive, and WCAG quality bar | `docs/specs/001-buyer-cabinet-mvp/frontend-quality-bar.md` | Checking design tokens, viewport matrix, and accessibility criteria |
| Architecture decision records | `docs/adr/0001-frontend-stack-and-architecture.md` | Reviewing accepted frontend stack, layered data architecture, and static hosting choices |
| Application domain, data, services, stores, and views | `src/domain/`, `src/data/`, `src/services/`, `src/stores/`, `src/components/`, `src/pages/` | Inspecting or extending business rules, repository adapter, or UI views |
| Automated test suites and test mount helpers | `tests/domain/`, `tests/services/`, `tests/components/`, `tests/i18n/`, `tests/smoke/` | Adding or verifying domain, repository, and UI tests |
| Local static build and GitHub Pages publisher | `scripts/deploy-pages.mjs`, `package.json` | Verifying bundle hygiene (`--dry-run`) or publishing `gh-pages` |
