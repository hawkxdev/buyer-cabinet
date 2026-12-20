# Implementation Plan: Buyer Cabinet MVP

**Architecture Reference:** [ADR-0001](../../adr/0001-frontend-stack-and-architecture.md)
**Date:** 2026-12-20
**Status:** Complete (Stages 1A–5 implemented, verified, and published on GitHub Pages)

## Overview

`buyer-cabinet` is a standalone buyer-facing web cabinet prototype for a trading company's B2B order request workflow. Opening the application loads the buyer's active request (`№853933`) directly without authentication, showing what is happening with the request, which supplier items have been matched against the buyer's requested lines, what remains pending, the preliminary total, shipping lead times, and a working PDF invoice download.

The codebase separates four responsibilities: typed domain logic with two independent status axes (`src/domain/`), dataset normalization and Zod validation (`src/data/`), an async repository abstraction (`src/services/orderRepository.ts`), and thin reactive views (`src/stores/`, `src/pages/`, `src/components/`). The application builds as a self-contained static SPA on `Vue 3.5`, `Vite 8`, `TypeScript 6`, `Tailwind CSS v4`, `@nuxt/ui v4`, `Pinia 4`, `Vue Router 5`, `@tanstack/vue-table v8`, `Zod 4`, and `Vitest 5`, with bundled Cyrillic typography (`@fontsource-variable/manrope`, `@fontsource-variable/golos-text`, `@fontsource-variable/jetbrains-mono`) and zero external runtime CDN dependencies.

## Architectural Summary

1. **Frontend Stack & Verified Compatibility Contracts:**
   - `Vue 3.5` (`<script setup lang="ts">`, `defineModel`, reactive props destructure), `Vite 8` (`Rolldown`/`Oxc`, `base: './'`, `resolve.tsconfigPaths: true`), `Vue Router 5` (built-in `vue-router/vite` registered before `vue()`, `createWebHashHistory()` default), `Pinia 4` (setup stores with explicit `@vue/devtools-api` peer), `Zod 4`, `Vitest 5` + `@vue/test-utils` + `happy-dom`, `ESLint 10` (`@nuxt/ui/eslint` + `eslint-plugin-better-tailwindcss`).
   - Compatibility pins: `typescript ^6.0.3` for `vue-tsc`/Volar and `@tanstack/vue-table ^8.21.3` for `@nuxt/ui v4` `UTable`.
   - `@nuxt/ui/vite` registers Tailwind CSS v4 internally (no duplicate `@tailwindcss/vite` plugin); `tsconfig.app.json` maps `#build/ui/*` to `./node_modules/.nuxt-ui/ui/*`.
2. **Two Independent Status Axes (`src/domain/`):**
   - **Processing Lifecycle (`OrderProcessingStatus`):** `received` ("Заявка получена") -> `matching` ("Подбор позиций", default state for `№853933` with 9 of 10 items matched) -> `offer_ready` ("Предложение и счёт готовы") -> `confirmed` ("Согласовано, ждёт отгрузки") -> `shipping` ("Отгружается / в пути") -> `completed` ("Выполнена"), plus `cancelled` ("Отменена").
   - **Payment Lifecycle (`PaymentStatus`, strictly decoupled from processing):** `not_invoiced` ("Счёт не выставлен"), `unpaid` ("Не оплачен", default for `№853933`), `partially_paid` ("Оплачен частично"), `paid` ("Оплачен").
   - **Unified Presentation Selector (`resolveRequestStatusPresentation`):** returns processing label, payment label, semantic color, icon, stepper index, blocker/action-required callout, next step hint, and invoice availability from one pure function so color, icon, and text never contradict each other and stay legible in greyscale (WCAG 1.4.1).
   - **Interactive State Switcher:** compact scenario bar allowing instant switching across 5 representative states (0/10 received + no invoice; 9/10 matching + preliminary unpaid invoice; 10/10 offer ready + unpaid invoice; 10/10 paid + preparing shipment; completed) to observe how the stepper, action banner, totals, and invoice actions react.
3. **B2B Line-Item Mapping, Pending Handling, and Shipping Groups:**
   - Each line item pairs the buyer's original request name (`clientName`) with the supplier's proposed item (`supplierName` + `supplierSku`), quantity, unit, kopeck-based unit price and subtotal (avoiding floating-point drift), shipping lead time (`shippingEta`), and item status (`matched` | `pending`).
   - **Pending item presentation (item #10, `Тройник DN160/110 45°`, 4 шт.):** rendered with a calm neutral/amber "Ожидает подбора" badge and clock icon plus "Цена и срок уточняются" copy — never `0 ₽` and never a red error state.
   - **Preliminary total (`131 786 ₽`):** clearly labelled as the preliminary sum across 9 of 10 matched items, paired with an explicit explanation that the final total and invoice will update once the remaining pending item is priced.
   - **Split shipping lead times:** highlights and filters the two distinct shipping waves present in the order (`2-3 рабочих дня после оплаты` for items 1-7 and `5-7 рабочих дней после оплаты` for items 8-9).
4. **Working PDF Invoice & Self-Contained Static Assets:**
   - Static sample dataset (`src/data/seedOrder.json`, validated through `Zod` via `src/data/datasetAdapter.ts`) and sample invoice PDF (`public/documents/invoice-demo.pdf`, clearly marked as fictional/non-payable).
   - Dedicated working download action (`download="invoice-demo.pdf"`), inline open-in-new-tab preview, and clean `@media print` order summary view.
   - Local Cyrillic variable typography (`Manrope`, `Golos Text`, `JetBrains Mono`), bilingual `RU / EN` interface toggle, FOUC-free Light / Dark / Auto theme mode (`<head>` script with `try/catch`), `overflow-x-clip` + `min-w-0`, `tabular-nums`, and >= 44px mobile touch targets.

## Configuration Parameters

| Parameter | Key / Variable | Default | Purpose |
| --- | --- | --- | --- |
| Build base path | `VITE_BASE_PATH` | `./` | Ensures assets and `public/documents/invoice-demo.pdf` resolve on root and subpath static hosts |
| Router history mode | `VITE_ROUTER_MODE` | `hash` | `hash` for static hosting without server rewrites; `history` for server deployments |
| Local persistence key | `STORAGE_KEY` | `buyer-cabinet:request:v1` | Versioned browser storage for interactive comments and scenario state with safe `try/catch` fallback |
| Seed dataset & PDF | `src/data/seedOrder.json`, `public/documents/invoice-demo.pdf` | Synthetic request `№853933` (`131 786,00 ₽`, 9 matched + 1 pending) | Self-contained order data and downloadable PDF invoice |

## Technical Risks & Mitigations

1. **Peer-dependency alignment (`Vite 8`, `@nuxt/ui 4`, `Pinia 4`, `Vitest 5`, `ESLint 10`):** pinned compatible majors (`typescript ^6.0.3`, `@tanstack/vue-table ^8.21.3`, `@vue/devtools-api ^8.2.1`) verified in `Stage 1A` before domain code begins.
2. **Long B2B product titles overflowing narrow viewports (`390px`):** solved via `min-w-0`, controlled wrapping (`break-words`), `overflow-x-clip`, and dedicated mobile cards sharing the exact same store selector as the desktop table.
3. **Desktop table vs mobile cards divergence:** prevented by a single filtered Pinia selector (`useOrderStore`) and an automated parity test in `Stage 3`.
4. **Reka UI `<Teleport>` modals and Vitest 5 defaults (`clearMocks: true`, strict async assertions):** handled with a shared test mount helper querying `document.body` via `await vi.waitFor()` and cleaning up mounted wrappers in `afterEach`.
5. **Broken relative PDF download path on GitHub Pages subpath (`/buyer-cabinet/`):** resolved using Vite's `import.meta.env.BASE_URL` helper for `documents/invoice-demo.pdf` and verified on `vite preview` + live Pages URL.

## Stages

- [x] Stage 1A: Scaffold, Toolchain, Tailwind v4, `@nuxt/ui v4`, and Build Pipeline (5 tasks)
- [x] Stage 1B: Domain Model, Two-Axis Status Machine, Dataset Adapter, Seed Data, and OrderRepository (5 tasks)
- [x] Stage 2: Cabinet Shell, Request `#853933` Header, Two-Axis Status Visualization, Scenario Switcher, and PDF Download (5 tasks)
- [x] Stage 3: Line Items Table & Mobile Cards, Client-to-Supplier Mapping, Pending Item, Preliminary Total, and Shipping Filters (5 tasks)
- [x] Stage 4: Documents View, Payer Details, Order Notes, Print Summary, and Visual/A11y Audit (5 tasks)
- [x] Stage 5: Public Documentation, Backend Architecture Proposal, Final Verification, and GitHub Pages Delivery (5 tasks)

---

<!-- === Stage 1A: Scaffold, Toolchain, Tailwind v4, @nuxt/ui v4, and Build Pipeline === -->
### Stage 1A: Scaffold, Toolchain, Tailwind v4, `@nuxt/ui v4`, and Build Pipeline

**Deliverable:** Verified pure-Vite `Vue 3.5 + Vite 8 + TypeScript 6 + Tailwind CSS v4 + @nuxt/ui v4 + Pinia 4 + Vue Router 5 + Vitest 5 + ESLint 10` scaffold with bundled Cyrillic typography, FOUC-free theme bootstrap, and green lint/typecheck/test/build checks.
**Dependencies:** none
**Files:**
- Create: `package.json`, `vite.config.ts`, `vitest.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json` — pinned toolchain, `vueRouter()` before `vue()`, `ui({ fonts: false })`, `#build/ui/*` path, Vitest `happy-dom` config
- Create: `eslint.config.ts` — Vue + TypeScript + synchronous `...nuxtUI(...)` with semantic token rules
- Create: `index.html`, `public/logo.svg`, `src/assets/css/main.css` — `lang="ru"`, blocking `<head>` dark-mode script, bundled `@fontsource-variable/inter`, Tailwind v4 `@theme` and `@media print` base rules
- Create: `src/main.ts`, `src/App.vue`, `src/pages/index.vue` — Vue, Pinia, Vue Router (`createWebHashHistory` default), `@nuxt/ui` `<UApp :locale="ru">`
- Test: `tests/setup.ts`, `tests/helpers/mountWithApp.ts`, `tests/smoke/app.spec.ts` — test environment setup and mount smoke test

**Tasks:**
- [x] Configure `package.json` (with compatible pins `typescript ^6.0.3`, `@tanstack/vue-table ^8.21.3`, `@vue/devtools-api ^8.2.1`, `@iconify-json/lucide`, `@fontsource-variable/manrope`, `@fontsource-variable/golos-text`, `@fontsource-variable/jetbrains-mono`), `vite.config.ts`, `vitest.config.ts`, `tsconfig*.json`, and `eslint.config.ts`
- [x] Create `index.html` (blocking dark-mode script with `try/catch`, `lang="ru"`, zero external font CDNs), `public/logo.svg`, and `src/assets/css/main.css` with bundled font and Tailwind v4 semantic tokens
- [x] Implement `src/main.ts`, `src/App.vue` (`<UApp>`), and initial placeholder route `src/pages/index.vue` with configurable hash/history routing
- [x] Install dependencies, create `tests/setup.ts`, `tests/helpers/mountWithApp.ts`, and `tests/smoke/app.spec.ts`
- [x] Verify `npm run lint`, `npm run typecheck`, `npm run test:run`, and `npm run build` exit 0 and `dist/` contains zero external font CDN URLs

**Verification:**
- *Technical:* all 4 scripts pass; `dist/` contains bundled `.woff2` fonts and zero `fonts.googleapis`/`fonts.bunny` references.
- *Visual:* not applicable at scaffold stage.

<!-- === Stage 1B: Domain Model, Two-Axis Status Machine, Dataset Adapter, Seed Data, and OrderRepository === -->
### Stage 1B: Domain Model, Two-Axis Status Machine, Dataset Adapter, Seed Data, and OrderRepository

**Deliverable:** Typed B2B request domain model with decoupled processing and payment status axes, exact kopeck arithmetic (`131 786,00 ₽`), validated `seedOrder.json`, static `invoice-demo.pdf`, interactive scenario presets, and `LocalStorageOrderRepository` covered by unit tests.
**Dependencies:** Stage 1A
**Files:**
- Create: `src/domain/orderTypes.ts`, `src/domain/schemas.ts` — domain interfaces (`OrderRequest`, `OrderItem`, `OrderProcessingStatus`, `PaymentStatus`, `PayerInfo`, `InvoiceInfo`, `StatusEvent`, `OrderComment`) and `Zod` schemas
- Create: `src/domain/orderStatus.ts`, `src/domain/money.ts` — two-axis status definitions, valid transitions, `resolveRequestStatusPresentation`, and kopeck-to-RUB currency formatting (`tabular-nums`-safe)
- Create: `src/data/seedOrder.json`, `src/data/scenarioPresets.ts`, `src/data/datasetAdapter.ts` — clean synthetic dataset for request `№853933` (9 matched + 1 pending), 5 interactive demo state presets, and `Zod`-validated adapter
- Create: `public/documents/invoice-demo.pdf`, `src/services/orderRepository.ts` — downloadable sample PDF invoice and async `OrderRepository` + `LocalStorageOrderRepository`
- Test: `tests/domain/orderStatus.spec.ts`, `tests/services/orderRepository.spec.ts` — unit tests for arithmetic (`13178600` kopecks), pending item invariants, status transitions, scenario presets, and storage resilience

**Tasks:**
- [x] Define `OrderRequest`, `OrderItem` (`clientName`, `supplierName`, `supplierSku`, `shippingEta`, `status: 'matched' | 'pending'`), two-axis status enums, `Zod` schemas, and exact kopeck money formatting utilities
- [x] Implement `resolveRequestStatusPresentation` and status transition matrix cleanly separating processing lifecycle from payment status, including stepper steps, timeline events, action-required callouts, and invoice download availability
- [x] Add cleaned `src/data/seedOrder.json` (`№853933`, 9 matched items totaling `131 786,00 ₽` across two shipping lead times + item #10 pending, fictional payer details), copy `public/documents/invoice-demo.pdf`, and build `datasetAdapter.ts`
- [x] Create 5 realistic scenario presets (`src/data/scenarioPresets.ts`) and implement `OrderRepository` + `LocalStorageOrderRepository` with `try/catch` private-mode fallback, comment persistence, scenario switching, and reset
- [x] Write and run unit tests verifying kopeck totals, pending-item exclusion from priced totals without zero-price misrepresentation, two-axis presentation consistency, and repository fallback behavior

**Verification:**
- *Technical:* `npm run test:run`, `npm run typecheck`, and `npm run lint` pass with 100% pass rate on domain and repository suites.
- *Visual:* not applicable (pure domain/data layer).

<!-- === Stage 2: Cabinet Shell, Request #853933 Header, Two-Axis Status Visualization, Scenario Switcher, and PDF Download === -->
### Stage 2: Cabinet Shell, Request `#853933` Header, Two-Axis Status Visualization, Scenario Switcher, and PDF Download

**Deliverable:** Responsive buyer cabinet shell opening directly on request `№853933` (`/`), displaying payer details, both status axes (`UStepper` + `UTimeline` + payment status card + action-required banner), interactive scenario switcher, and a working PDF invoice download button.
**Dependencies:** Stage 1B
**Files:**
- Create: `src/stores/order.ts`, `src/stores/ui.ts` — Pinia setup stores managing active request, selected demo scenario, filters, comments, and theme state
- Create: `src/layouts/default.vue`, `src/components/layout/CabinetHeader.vue`, `src/components/layout/ScenarioSwitcherBar.vue` — compact responsive top navigation (`Заявка`, `Документы`, `Реквизиты`), theme toggle, and non-intrusive scenario switcher bar
- Create: `src/components/order/OrderHeroCard.vue`, `src/components/order/OrderLifecycleSection.vue`, `src/components/order/PaymentAndInvoiceCard.vue` — request header, payer summary, horizontal `UStepper` + vertical `UTimeline`, separate payment status block, and working PDF download/preview actions
- Modify: `src/pages/index.vue` — primary buyer request workspace (`№853933`)
- Test: `tests/components/orderOverview.spec.ts` — tests for direct load of `№853933`, scenario switching across all 5 states, decoupled processing/payment badges, and PDF download link resolution

**Tasks:**
- [x] Implement `useOrderStore` and `useUiStore` connected to `OrderRepository` with `storeToRefs`-safe reactive getters
- [x] Build `default.vue` and `CabinetHeader.vue` (compact fixed top bar keeping 3 primary destinations visible on desktop and mobile with >= 44px touch targets, theme switcher, and `overflow-x-clip` / `min-w-0`)
- [x] Implement `ScenarioSwitcherBar.vue` allowing one-click switching between the 5 lifecycle/payment scenarios plus modal-confirmed reset (`UModal`, no `window.confirm()`)
- [x] Implement `OrderHeroCard.vue`, `OrderLifecycleSection.vue` (horizontal `UStepper` with `aria-current="step"`, vertical `UTimeline`, clear "what happens next" / action-required banner), and `PaymentAndInvoiceCard.vue` (separate payment badge, preliminary/final total, working `invoice-demo.pdf` download + open preview)
- [x] Add component tests verifying all 5 scenarios, decoupled processing vs payment states, PDF asset href generation, and inspect rendered desktop/mobile views

**Verification:**
- *Technical:* `lint`, `typecheck`, `test:run`, and `build` pass.
- *Visual:* first live browser render check at `1440px` and `390px` (light/dark mode, zero horizontal overflow, clear visual hierarchy).

<!-- === Stage 3: Line Items Table & Mobile Cards, Client-to-Supplier Mapping, Pending Item, Preliminary Total, and Shipping Filters === -->
### Stage 3: Line Items Table & Mobile Cards, Client-to-Supplier Mapping, Pending Item, Preliminary Total, and Shipping Filters

**Deliverable:** Clear, scannable positions section showing `clientName -> supplierName` + SKU mapping, calm pending-item state for item #10, preliminary total (`131 786 ₽`) with clear caveat, search + filters by item status and shipping lead time, and desktop/mobile parity.
**Dependencies:** Stage 2
**Files:**
- Create: `src/components/order/PositionsToolbar.vue` — instant search (client name, supplier name, SKU), status filter chips (`Все (10)`, `Подобрано (9)`, `Ожидает подбора (1)`), shipping-wave filter (`2-3 раб. дня`, `5-7 раб. дней`), URL + `sessionStorage` sync
- Create: `src/components/order/PositionsDesktopTable.vue` — `@tanstack/vue-table` desktop view with paired two-line client/supplier cell layout, tabular pricing, shipping ETA badges, and distinct calm styling for `pending` rows
- Create: `src/components/order/PositionsMobileCards.vue` — responsive stacked mobile cards built on the exact same store slice for comfortable readability of long Russian B2B titles
- Create: `src/components/order/OrderSummaryFooter.vue` — preliminary vs final total panel (`131 786,00 ₽`, `9 из 10 позиций`, explicit explanation of why the total may still change, shipping timeline summary, direct PDF download CTA)
- Test: `tests/components/positionsSection.spec.ts` — tests for client/supplier linkage, pending item #10 rendering without `0 ₽`, filter persistence, empty states, and desktop/mobile parity

**Tasks:**
- [x] Implement `PositionsToolbar.vue` with search, item-status tabs, and shipping-wave filter (`2-3` vs `5-7 рабочих дней`), persisted in URL query and `sessionStorage`
- [x] Implement `PositionsDesktopTable.vue` (`@tanstack/vue-table`) showing clear client-request-to-supplier-offer pairing, SKU badge, quantity/unit, `tabular-nums` price/subtotal, shipping ETA, and calm non-error treatment of item #10 (`Ожидает подбора`, `Цена уточняется`)
- [x] Implement `PositionsMobileCards.vue` consuming the exact same filtered items selector so long product titles wrap cleanly on `390px` viewports without horizontal overflow
- [x] Implement `OrderSummaryFooter.vue` presenting `131 786,00 ₽` as a preliminary sum for 9 of 10 positions with an explicit notice about pending item #10 and shipping-wave breakdown
- [x] Write and run component tests verifying pending item #10 never displays `0 ₽`, accurate `131 786` formatting, predicate-based empty states, and strict desktop/mobile parity

**Verification:**
- *Technical:* `lint`, `typecheck`, `test:run`, and `build` pass; desktop/mobile parity test green.
- *Visual:* rendered inspection of all 10 positions (including long names and item #10) on `1440px` and `390px`.

<!-- === Stage 4: Documents View, Payer Details, Order Notes, Print Summary, and Visual/A11y Audit === -->
### Stage 4: Documents View, Payer Details, Order Notes, Print Summary, and Visual/A11y Audit

**Deliverable:** Dedicated `Документы` (`/documents`) and `Реквизиты` (`/requisites`) views, interactive buyer comments/questions on the request, printable order summary (`@media print`), in-app 404 recovery, and full visual/a11y polish.
**Dependencies:** Stage 3
**Files:**
- Create: `src/pages/documents.vue` — documents registry with working PDF invoice download (`DEMO-853933`), open preview, training-document disclaimer, and printable order summary action
- Create: `src/pages/requisites.vue` — full payer details (`ООО Учебный покупатель`, ИНН, КПП, адрес, email) with one-click copy buttons and fictional-data notice
- Create: `src/components/order/OrderCommentsCard.vue`, `src/pages/not-found.vue` — persistent buyer questions/notes panel (`role="status"` live region) and catch-all 404 route with explicit return link (`‹ К заявке №853933`)
- Modify: `src/assets/css/main.css` — refined `@media print` light-paper stylesheet hiding chrome and scenario switcher
- Test: `tests/components/documentsAndComments.spec.ts` — tests for document download links, copyable requisites, comment submission, and 404 recovery

**Tasks:**
- [x] Implement `/documents` page with working `invoice-demo.pdf` download/preview, status-aware availability messaging, and print-summary trigger
- [x] Implement `/requisites` page presenting payer requisites with accessible copy buttons and explicit fictional-data disclaimer
- [x] Implement `OrderCommentsCard.vue` (persisted in `OrderRepository`, `role="status"` live feedback) and catch-all `not-found.vue` route
- [x] Polish `@media print`, keyboard focus rings, `prefers-reduced-motion`, and greyscale WCAG 1.4.1 contrast across all status badges
- [x] Write component tests and run a full visual + accessibility review on `1440px` and `390px` (light, dark, and print preview)

**Verification:**
- *Technical:* `lint`, `typecheck`, `test:run`, and `build` pass.
- *Visual:* browser inspection of `/`, `/documents`, `/requisites`, dark mode, print preview, and mobile `390px` with zero overflow or contrast defects.

<!-- === Stage 5: Public Documentation, Backend Architecture Proposal, Final Verification, and GitHub Pages Delivery === -->
### Stage 5: Public Documentation, Backend Architecture Proposal, Final Verification, and GitHub Pages Delivery

**Deliverable:** Production-quality public documentation (`README.md`, `README.ru.md`, `AGENTS.md`, `project-guide`), reproducible local GitHub Pages deployment script (`scripts/deploy-pages.mjs`), verified build/test/security checks, and live HTTPS demo on GitHub Pages.
**Dependencies:** Stage 4
**Files:**
- Create: `scripts/deploy-pages.mjs` — self-contained local build and orphan `gh-pages` branch publisher
- Modify: `README.md`, `README.ru.md` — live HTTPS demo link, verified local run/test/build commands, reproducible GitHub Pages publication steps, stack & two-axis status rationale, proposed backend architecture (order storage, REST API, access control, invoice generation/delivery), prototype limitations, and AI tool usage disclosure
- Modify: `AGENTS.md`, `.agents/skills/project-guide/SKILL.md`, `.agents/skills/project-guide/references/kb-index.md` — updated implemented stage, verified commands, and module layout
- Test: full `npm run lint && npm run typecheck && npm run test:run && npm run build` + `vite preview` + live HTTPS verification

**Tasks:**
- [x] Implement and locally verify `scripts/deploy-pages.mjs` (clean build with `base: './'`, verifying PDF download and routes under local `vite preview`)
- [x] Update `README.md` and `README.ru.md` with verified commands, reproducible deployment steps, status-model explanation, proposed server architecture (storage, API, RBAC/token access, invoices), prototype limitations, and AI usage note
- [x] Update `AGENTS.md` and `project-guide` to reflect the implemented codebase and verified commands
- [x] Run complete local verification (`lint`, `typecheck`, `test:run`, `build`), secret scan, and public-content check across all outgoing files
- [x] Publish repository and `gh-pages` static demo on GitHub, verify direct HTTPS access without authentication, verify working PDF download, and confirm zero console/network 404 errors

**Verification:**
- *Technical:* all automated checks exit 0; live HTTPS demo loads cleanly without login, downloads `invoice-demo.pdf` (HTTP 200), displays `131 786 ₽` and 9/10 + 1 pending accurately, and emits zero console or network errors.
- *Visual:* final live-URL check on desktop (`1440px`) and mobile (`390px`).
