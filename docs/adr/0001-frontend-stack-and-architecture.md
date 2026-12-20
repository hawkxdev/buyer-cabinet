# ADR-0001: Frontend Stack, Layered Data Architecture, and Static Hosting

- **Status:** Accepted
- **Date:** 2026-12-20
- **Scope:** `buyer-cabinet` web prototype (MVP foundation)

## Context

`buyer-cabinet` requires a modern, responsive buyer-facing order cabinet that:
- delivers high visual polish, accessibility, and realistic order workflows (status tracking, filtering, line items, documents, comments, repeat order);
- runs cleanly as a static frontend prototype with zero mandatory backend infrastructure;
- remains cleanly structured so an external dataset can be plugged in rapidly and a real server API (for example `Node.js + PostgreSQL`) can be attached later without rewriting UI components;
- deploys reliably to a free public static host accessible globally and from Russia without requiring dedicated server or VPS infrastructure.

## Decision

1. **Core Frontend Stack (December 2026 baseline):**
   - `Vue 3.5` (`<script setup lang="ts">`) + `Vite 8` + `TypeScript 6` (`strict: true`, pinned to `^6.0.3` for `@nuxt/ui 4.13.x` / `vue-tsc 3.4.x` compatibility).
   - `Tailwind CSS v4` + `@nuxt/ui v4` (Reka UI primitives via `@nuxt/ui/vite` in pure Vite SPA mode, supplying `UStepper`, `UTimeline`, `UTable`, `USlideover`, `UModal`, `UCommandPalette`, `UBadge`, `UTabs`, `UEmpty`).
   - `Pinia 4` for client state, `@tanstack/vue-table v8` (`^8.21.3` for `@nuxt/ui` compatibility) for order tables, `Zod 4` for runtime schema validation, `Vitest 5` + `@vue/test-utils` + `happy-dom` for automated tests, `ESLint 10` (`@nuxt/ui/eslint`) for linting.
   - Base UI starter template: `nuxt-ui-templates/dashboard-vue` (MIT), stripped of remote demo URLs, cookie banner, and seller-admin pages.
2. **Four-Layer Architecture (`domain` -> `data` -> `services` -> `stores/UI`):**
   - `src/domain/`: typed entities, `Zod` schemas, finite order status transition rules, and a single `resolveOrderStatusPresentation` selector ensuring consistent semantic badges, icons, greyscale legibility (WCAG 1.4.1), and state-driven actions.
   - `src/data/datasetAdapter.ts`: isolated boundary that maps and validates external/seed datasets into domain entities.
   - `src/services/orderRepository.ts`: async `OrderRepository` interface backed by `LocalStorageOrderRepository` by default (versioned storage key, safe private-mode fallback, one-click demo reset), swappable for an HTTP API adapter later.
3. **Self-Contained Runtime and Static Delivery:**
   - Bundle Cyrillic-capable typography locally (`@fontsource-variable/inter`) so zero external font CDN calls happen at runtime.
   - Default to `createWebHashHistory()` and relative Vite `base: './'` (overridable via `VITE_ROUTER_MODE` / `VITE_BASE_PATH`) for zero-config deep linking on GitHub Pages.
   - Publish to GitHub Pages (`gh-pages` orphan branch) via a self-contained build/deploy script (`scripts/deploy-pages.mjs`) without mandatory CI infrastructure.

## Alternatives Considered

- **Nuxt 4 SSR (`nuxt-ui-templates/dashboard`):** rejected for MVP because static SPA hosting needs no SSR server; `@nuxt/ui/vite` delivers the same UI library inside a simpler Vite SPA.
- **`shadcn-vue` admin templates:** viable alternative with full component source ownership, but carries larger template boilerplate to prune compared to `dashboard-vue`.
- **Monorepo enterprise Vue admin kits (`vue-vben-admin`):** rejected due to heavy monorepo overhead unsuitable for a lightweight standalone cabinet.
- **Cloudflare Pages / Vercel / Netlify as primary demo host:** rejected due to ISP throttling (~16 KB cutoff on Cloudflare) and intermittent connection resets from Russian networks without VPN.

## Consequences

- **Positive:** fast delivery, zero runtime backend cost, strict separation between UI and data source, clean upgrade path to a real backend, reliable static demo access via GitHub Pages.
- **Trade-offs:** initial version persists demo mutations per browser via `localStorage` until an HTTP adapter is added; using `@nuxt/ui` keeps UI primitives in a package rather than copied into `src/components/ui/`.
