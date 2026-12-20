# Implementation Plan: Buyer Cabinet MVP

**Architecture Reference:** [ADR-0001](../../adr/0001-frontend-stack-and-architecture.md)
**Date:** 2026-12-20
**Status:** Planned (pre-implementation)

## Overview

`buyer-cabinet` is a standalone buyer-facing web cabinet prototype for tracking orders, inspecting status timelines, reviewing line items and documents, and submitting order-related actions and comments. The application is designed as a self-contained static SPA built with `Vue 3.5`, `Vite 8`, `TypeScript 6`, `Tailwind CSS v4`, `@nuxt/ui v4`, `Pinia 4`, `@tanstack/vue-table v8`, `Zod 4`, and `Vitest 5`, with zero runtime dependency on external CDNs or remote demo APIs.

The codebase separates four responsibilities: typed domain logic (`src/domain/`), dataset ingestion and normalization (`src/data/`), an async persistence interface (`src/services/orderRepository.ts`), and thin reactive views (`src/stores/`, `src/pages/`, `src/components/`). Replacing the data source or connecting a live backend API requires swapping only the adapter or repository implementation without altering UI components.

## Architectural Summary

1. **Frontend Stack & UI Primitives:** `Vue 3.5` (`<script setup lang="ts">`), `Vite 8`, `TypeScript 6` (strict), `Tailwind CSS v4`, `@nuxt/ui v4` (Reka UI primitives: `UStepper`, `UTimeline`, `UTable`, `USlideover`, `UModal`, `UCommandPalette`, `UBadge`, `UTabs`, `UEmpty`), `Pinia 4`, `@tanstack/vue-table v8`, `Zod 4`, `Vitest 5`, and `ESLint 10` (`@nuxt/ui/eslint`).
2. **Domain & Data Boundaries:**
   - `OrderStatus` (domain status code in `src/domain/orderTypes.ts`) is decoupled from `StatusPresentation` (computed UI view model in `src/domain/orderStatus.ts`: label, semantic color, icon, stepper index, blocker flag, and available actions) so color, icon, and text remain consistent and legible in greyscale (WCAG 1.4.1).
   - `DatasetAdapter` (`src/data/datasetAdapter.ts`) validates and normalizes incoming seed or external JSON datasets through `Zod` schemas (`src/domain/schemas.ts`).
   - `OrderRepository` (`src/services/orderRepository.ts`) defines the async contract for order queries and mutations (`listOrders`, `getOrderById`, `transitionStatus`, `createRepeatOrder`, `cancelOrder`, `addOrderComment`, `resetDemoData`). The default `LocalStorageOrderRepository` persists changes under a versioned browser storage key with private-mode fallback (`try/catch`), enabling drop-in replacement by an HTTP API repository later.
3. **Buyer-Centric UX & Accessibility:**
   - **Overview (`/`):** surfaces actionable blockers (orders awaiting payment or confirmation) above summary KPI cards and recent orders.
   - **Orders Registry (`/orders`):** instant search (order number, PO/reference number, SKU/item title) persisted in URL query and `sessionStorage`, status tabs, faceted filters, sorting, and synchronized desktop table + mobile card views backed by a single Pinia store.
   - **Order Details (`/orders/:id`):** 6 core header attributes with one-click ID copy, explicit return navigation (`‹ К списку заказов`), horizontal macro `UStepper` + vertical event `UTimeline`, line-item breakdown, printable order summary (`@media print`), order comment thread (`role="status"`), and styled `UModal` confirmation for destructive actions (Cancel focused by default, no native `window.confirm()`).
4. **Self-Contained Static Runtime:**
   - Bundled Cyrillic-ready typography (`@fontsource-variable/inter`) avoids external font CDN requests.
   - Hash routing (`createWebHashHistory()`) and relative asset base (`./`) are enabled by default so static hosting (such as GitHub Pages) handles deep links and page reloads without server rewrite rules.

## Configuration Parameters

| Parameter | Key / Variable | Default | Purpose |
| --- | --- | --- | --- |
| Build base path | `VITE_BASE_PATH` | `./` | Ensures assets resolve cleanly on root or subpath static hosts |
| Router history mode | `VITE_ROUTER_MODE` | `hash` | `hash` for static hosting; `history` for server-configured deployments |
| Local persistence key | `STORAGE_KEY` | `buyer-cabinet:orders:v1` | Versioned browser storage namespace for interactive demo state |
| Seed dataset boundary | `src/data/seedOrders.json` -> `src/data/datasetAdapter.ts` | Synthetic orders dataset | Single entry point for swapping sample or external order data |

## Technical Risks & Mitigations

1. **Peer-dependency alignment across `Vite 8`, `@nuxt/ui 4`, and `Vitest 5`:** resolved upfront in `Stage 1A` with pinned compatible majors (`typescript ^6.0.3`, `@tanstack/vue-table ^8.21.3`) and a verified lockfile before feature code begins.
2. **External dataset schema variations:** isolated inside `src/data/datasetAdapter.ts` and `src/domain/schemas.ts` so field or status remapping never leaks into UI components.
3. **Desktop table vs mobile card drift:** prevented by a single filtered store selector, shared `resolveOrderStatusPresentation`, and an automated desktop/mobile parity test in `Stage 3`.
4. **Mobile horizontal overflow or broken sticky chrome:** mitigated via `overflow-x: clip`, `min-width: 0` on flex/grid containers, >= 44px touch targets, and viewport checks at `1440px` and `390px`.

## Stages

- [ ] Stage 1A: Scaffold, Toolchain, and Build Pipeline (5 tasks)
- [ ] Stage 1B: Domain Model, Status Machine, Dataset Adapter, and OrderRepository (5 tasks)
- [ ] Stage 2: Cabinet Shell, Navigation, Command Search, and Overview (5 tasks)
- [ ] Stage 3: Orders Registry, Search, Faceted Filters, and Mobile Parity (5 tasks)
- [ ] Stage 4: Order Details, Stepper/Timeline, Actions, Print Summary, and Comments (5 tasks)
- [ ] Stage 5: Documents, Profile, Demo Switcher, and Dataset Contract (4 tasks)
- [ ] Stage 6: Quality Audit, Accessibility Check, Documentation, and Static Demo Delivery (5 tasks)

---

<!-- === Stage 1A: Scaffold, Toolchain, and Build Pipeline === -->
### Stage 1A: Scaffold, Toolchain, and Build Pipeline

**Deliverable:** Clean `Vue 3.5 + Vite 8 + @nuxt/ui v4 + Tailwind v4 + Pinia + Vitest + ESLint` application scaffold with bundled typography, hash routing default, and passing build/lint/typecheck/smoke-test checks.
**Dependencies:** none
**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json` — build, TypeScript, and Vitest (`happy-dom`) configuration
- Create: `eslint.config.ts` — Vue, TypeScript, and `@nuxt/ui/eslint` rules
- Create: `index.html`, `public/logo.svg`, `src/assets/css/main.css` — HTML entry, bundled `@fontsource-variable/inter`, theme tokens
- Create: `src/main.ts`, `src/App.vue` — Vue, Pinia, Vue Router, and `@nuxt/ui` bootstrap
- Test: `tests/smoke/app.spec.ts` — application mount smoke test

**Tasks:**
- [ ] Configure `package.json`, `vite.config.ts`, `tsconfig*.json`, and `eslint.config.ts` with compatible versions and `base: './'`
- [ ] Create `index.html` (`lang="ru"`, no external font CDNs), `public/logo.svg`, and `src/assets/css/main.css` with bundled typography and semantic color tokens
- [ ] Implement `src/main.ts` and `src/App.vue` with `Pinia`, `@nuxt/ui`, and configurable router history (`hash` default)
- [ ] Install dependencies, commit lockfile alignment, and add `tests/smoke/app.spec.ts`
- [ ] Verify clean `npm run lint`, `npm run typecheck`, `npm run test:run`, and `npm run build`

**Verification:**
- *Technical:* `lint`, `typecheck`, `test:run`, and `build` exit 0; `dist/` contains zero external font CDN references.
- *Visual:* not applicable at scaffold stage.

<!-- === Stage 1B: Domain Model, Status Machine, Dataset Adapter, and OrderRepository === -->
### Stage 1B: Domain Model, Status Machine, Dataset Adapter, and OrderRepository

**Deliverable:** Typed order domain model, finite status transition matrix, unified status presentation selector, validated `datasetAdapter`, synthetic seed data, and `LocalStorageOrderRepository` covered by unit tests.
**Dependencies:** Stage 1A
**Files:**
- Create: `src/domain/orderTypes.ts`, `src/domain/schemas.ts` — domain entities and `Zod` validation schemas
- Create: `src/domain/orderStatus.ts`, `src/domain/orderTransitions.ts` — unified `resolveOrderStatusPresentation` selector and transition guards
- Create: `src/data/seedOrders.json`, `src/data/datasetAdapter.ts` — realistic synthetic dataset (covering all statuses, blockers, partial shipments, documents, comments) and mapping adapter
- Create: `src/services/orderRepository.ts` — async `OrderRepository` interface and `LocalStorageOrderRepository`
- Test: `tests/domain/orderStatus.spec.ts`, `tests/services/orderRepository.spec.ts` — unit tests for schemas, transitions, storage fallback, and reset

**Tasks:**
- [ ] Define domain types and `Zod` schemas for `Order`, `OrderItem`, `OrderStatus`, `StatusEvent`, `OrderDocument`, `OrderComment`, and `BuyerProfile`
- [ ] Implement finite transition rules and the unified `resolveOrderStatusPresentation` selector (label, semantic tone, icon, stepper step, blocker flag, primary/secondary actions)
- [ ] Create synthetic `src/data/seedOrders.json` (8-12 orders across all lifecycle states including unpaid blocker, split shipment, completed, and cancelled) and `datasetAdapter.ts`
- [ ] Implement `OrderRepository` and `LocalStorageOrderRepository` with versioned storage key, safe `try/catch`, repeat order, cancellation, status advance, comments, and demo reset
- [ ] Add and run unit tests covering schema validation, invalid transitions, selector consistency, and all repository operations

**Verification:**
- *Technical:* `npm run test:run`, `npm run typecheck`, and `npm run lint` pass with full domain and repository coverage.
- *Visual:* not applicable (pure domain/service layer).

<!-- === Stage 2: Cabinet Shell, Navigation, Command Search, and Overview === -->
### Stage 2: Cabinet Shell, Navigation, Command Search, and Overview

**Deliverable:** Responsive cabinet shell (navigation, theme toggle, `Cmd+K` quick search) and the `Overview` (`/`) landing screen with actionable blocker queue, KPI cards, and recent orders.
**Dependencies:** Stage 1B
**Files:**
- Create: `src/stores/orders.ts`, `src/stores/ui.ts` — Pinia stores for orders, filters, active buyer, and navigation UI
- Create: `src/layouts/default.vue`, `src/components/layout/CabinetSidebar.vue`, `src/components/layout/CabinetNavbar.vue`, `src/components/layout/CommandSearch.vue` — cabinet layout shell
- Create: `src/pages/index.vue`, `src/components/overview/ActionQueueCard.vue`, `src/components/overview/OverviewKpiGrid.vue` — overview screen
- Test: `tests/components/overview.spec.ts` — tests for blocker visibility, KPI counts, and navigation

**Tasks:**
- [ ] Implement `useOrdersStore` and `useUiStore` connected to `OrderRepository`
- [ ] Build cabinet shell (`default.vue`, `CabinetSidebar`, `CabinetNavbar`) with 4 primary sections (`Обзор`, `Заказы`, `Документы`, `Профиль`), light/dark theme toggle, and `overflow-x: clip` / `min-width: 0`
- [ ] Implement `CommandSearch` (`Cmd+K`) to jump between sections and search orders by ID, PO number, or item title
- [ ] Implement `Overview` (`/`): priority "Requires your action" block showing every unpaid/blocking order with direct CTA, 4 KPI cards, and recent orders list
- [ ] Add component tests (including older-unpaid alongside newer-paid ordering) and inspect rendered desktop/mobile layouts

**Verification:**
- *Technical:* `lint`, `typecheck`, `test:run`, and `build` pass.
- *Visual:* rendered inspection at `1440px` and `390px` (light/dark themes, zero horizontal overflow, >= 44px touch targets).

<!-- === Stage 3: Orders Registry, Search, Faceted Filters, and Mobile Parity === -->
### Stage 3: Orders Registry, Search, Faceted Filters, and Mobile Parity

**Deliverable:** Orders registry (`/orders`) with instant search, status tabs, faceted filters, sorting, desktop table, and mobile cards synchronized through one store.
**Dependencies:** Stage 2
**Files:**
- Create: `src/pages/orders/index.vue` — orders registry route with URL query and `sessionStorage` filter persistence
- Create: `src/components/orders/OrdersToolbar.vue` — search input, status tabs, faceted filters, and active-filter reset
- Create: `src/components/orders/OrdersDesktopTable.vue` — `@tanstack/vue-table` view with sorting, ID copy button, and status badges
- Create: `src/components/orders/OrdersMobileCards.vue` — mobile card list sharing the same store and status selector
- Test: `tests/components/ordersRegistry.spec.ts` — filtering, persistence, empty states, and desktop/mobile parity tests

**Tasks:**
- [ ] Implement `OrdersToolbar` (search by order ID/PO/SKU, status tabs, period and delivery/payment filters, active-filter count, reset) synced with URL query and `sessionStorage`
- [ ] Implement `OrdersDesktopTable` using `@tanstack/vue-table` with column sorting, one-click order ID copy, and unified status badges
- [ ] Implement `OrdersMobileCards` rendering the identical filtered order slice and status presentation on narrow viewports
- [ ] Implement predicate-based empty states ("No orders yet" vs "No orders match current filters" with one-click reset)
- [ ] Add component tests for search persistence, faceted filtering, empty states, and strict desktop/mobile data parity

**Verification:**
- *Technical:* `lint`, `typecheck`, `test:run`, and `build` pass; parity test verifies identical counts and labels across views.
- *Visual:* rendered inspection at `1440px` (table + toolbar) and `390px` (cards without clipping or overflow).

<!-- === Stage 4: Order Details, Stepper/Timeline, Actions, Print Summary, and Comments === -->
### Stage 4: Order Details, Stepper/Timeline, Actions, Print Summary, and Comments

**Deliverable:** Order detail view (`/orders/:id`) featuring 6 header attributes, horizontal `UStepper` + vertical `UTimeline`, line items, state-driven buyer actions, printable summary, and persistent order comments.
**Dependencies:** Stage 3
**Files:**
- Create: `src/pages/orders/[id].vue` — order detail route with explicit return link (`‹ К списку заказов`) and in-cabinet 404 state
- Create: `src/components/orders/OrderHeaderSummary.vue`, `src/components/orders/OrderLifecycleBlock.vue` — header metadata + `UStepper` and `UTimeline`
- Create: `src/components/orders/OrderItemsTable.vue`, `src/components/orders/OrderActionsBar.vue` — line items, state-driven CTAs, muted unavailable controls with explanations, and cancellation `UModal`
- Create: `src/components/orders/OrderCommentsPanel.vue`, `src/components/orders/OrderPrintView.vue` — comment thread (`role="status"`) and print summary (`@media print`)
- Test: `tests/components/orderDetails.spec.ts` — tests for lifecycle rendering, modal cancellation, repeat order, comments, and missing-order state

**Tasks:**
- [ ] Implement `OrderHeaderSummary` (order ID + PO + copy, status badge, buyer, ETA, tracking/delivery, payment) with explicit return link `‹ К списку заказов` and missing-order state
- [ ] Implement `OrderLifecycleBlock` combining horizontal macro `UStepper` (`aria-current="step"`) and vertical event `UTimeline` with blocker callouts
- [ ] Implement `OrderItemsTable` (SKU, title, quantity, price, subtotal, per-item status) and `OrderActionsBar` (repeat order, payment/receipt confirmation, muted unavailable actions with explanations, and styled cancellation `UModal` with Cancel focused by default)
- [ ] Implement `OrderCommentsPanel` (persisted comments via `OrderRepository` with accessible `role="status"` live region) and `OrderPrintView` (`@media print` layout + summary export)
- [ ] Add component tests covering lifecycle steps, modal cancellation without `window.confirm()`, repeat order creation, comments, and 404 handling

**Verification:**
- *Technical:* `lint`, `typecheck`, `test:run`, and `build` pass.
- *Visual:* rendered inspection of `/orders/:id` at `1440px` and `390px`, print preview, and cancellation modal focus/contrast.

<!-- === Stage 5: Documents, Profile, Demo Switcher, and Dataset Contract === -->
### Stage 5: Documents, Profile, Demo Switcher, and Dataset Contract

**Deliverable:** Aggregated documents registry (`/documents`), buyer profile and addresses (`/settings`), interactive demo controls, and public documentation of the dataset ingestion contract.
**Dependencies:** Stage 4
**Files:**
- Create: `src/pages/documents.vue` — cross-order invoices/acts/packing slips registry with status filter and print/view links
- Create: `src/pages/settings/index.vue`, `src/components/settings/DemoControlPanel.vue` — buyer profile, shipping addresses, theme selector, and interactive demo switcher (active buyer, simulated status transition, modal-confirmed data reset)
- Create: `docs/specs/001-buyer-cabinet-mvp/dataset-contract.md` — schema and instructions for connecting an external JSON dataset through `datasetAdapter.ts`
- Test: `tests/components/documentsAndDemo.spec.ts` — tests for document filtering, buyer switching, status simulation, and storage reset

**Tasks:**
- [ ] Implement `Documents` (`/documents`) with status/order filtering and quick links to order print summaries
- [ ] Implement `Profile & Settings` (`/settings`) with buyer details, delivery address book, and theme preference (`light`/`dark`/`system`)
- [ ] Implement `DemoControlPanel` supporting sample buyer switching, simulated next-status transitions, and modal-confirmed reset to initial seed data
- [ ] Document `dataset-contract.md` and add tests covering documents, buyer switching, status simulation, and demo reset

**Verification:**
- *Technical:* `lint`, `typecheck`, `test:run`, and `build` pass.
- *Visual:* rendered inspection of `/documents` and `/settings` at `1440px` and `390px`.

<!-- === Stage 6: Quality Audit, Accessibility Check, Documentation, and Static Demo Delivery === -->
### Stage 6: Quality Audit, Accessibility Check, Documentation, and Static Demo Delivery

**Deliverable:** Verified, accessible application with up-to-date public documentation (`README.md`, `README.ru.md`, `AGENTS.md`, `project-guide`) and a live static demo published to GitHub Pages.
**Dependencies:** Stage 5
**Files:**
- Create: `scripts/deploy-pages.mjs` — script to build `dist/` and publish static assets to an orphan `gh-pages` branch
- Modify: `README.md`, `README.ru.md` — verified setup/run/test commands, live demo URL, and concise architecture explanation
- Modify: `AGENTS.md`, `.agents/skills/project-guide/SKILL.md`, `.agents/skills/project-guide/references/kb-index.md` — updated project stage, commands, and module boundaries
- Test: full `npm run lint && npm run typecheck && npm run test:run && npm run build` verification

**Tasks:**
- [ ] Run visual and accessibility checks across all screens at `1440px` and `390px` (light/dark themes, WCAG 1.4.1 greyscale status readability, keyboard navigation, `prefers-reduced-motion`, zero external CDN calls)
- [ ] Implement and test `scripts/deploy-pages.mjs` against a clean local `vite preview` build
- [ ] Update `README.md`, `README.ru.md`, `AGENTS.md`, and `project-guide` with verified commands, stack summary, and live demo link
- [ ] Run final full verification (`lint`, `typecheck`, `test:run`, `build`) and verify clean outgoing tree with zero leaked secrets
- [ ] Publish static demo to GitHub Pages (`gh-pages`) and verify the live URL loads cleanly with zero console or 404 errors

**Verification:**
- *Technical:* `lint`, `typecheck`, `test:run`, and `build` pass; zero console errors or 404s on local preview and live GitHub Pages URL.
- *Visual:* final inspection of all 5 screens on desktop (`1440px`) and mobile (`390px`), including print view and confirmation modals.
