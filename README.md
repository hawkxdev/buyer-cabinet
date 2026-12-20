# Buyer Cabinet

[Русская версия](README.ru.md) · **Live Preview:** [https://hawkxdev.github.io/buyer-cabinet/](https://hawkxdev.github.io/buyer-cabinet/)

`buyer-cabinet` is a standalone B2B buyer order request portal designed around clarity, financial precision, and zero-friction access to order status, item matching, and billing documents. Opening the application loads active request `#853933` directly without requiring sign-in, presenting what is matched, what is still pending, when items ship, and how to download the invoice.

## What It Solves

B2B procurement requests rarely behave like simple consumer carts: requested product names differ from supplier SKUs, partial sourcing happens before an entire list is finalized, and payment runs independently of fulfillment waves. `buyer-cabinet` addresses these workflows through:

- **Decoupled Processing & Payment Statuses:** Order processing (`received` -> `matching` -> `offer_ready` -> `confirmed` -> `shipping` -> `completed`) and payment status (`not_invoiced` -> `unpaid` -> `partially_paid` -> `paid`) are tracked independently so partial matching or split shipments never produce contradictory labels.
- **Client-to-Supplier Item Mapping:** Each row explicitly pairs the buyer's original line name (`clientName`) with the supplier's proposed product (`supplierName`) and monospace `supplierSku`, eliminating guesswork during invoice reconciliation.
- **Calm Pending-Item Handling:** Unmatched item #10 (`Тройник DN160/110 45°`, 4 pcs) renders with a neutral/amber pending badge and `Price and lead time TBD` copy—never misrepresented as `0 ₽` and never styled as an error.
- **Preliminary Totals & Shipping Waves:** Displays the preliminary total (`131 786,00 ₽` across 9 of 10 matched items, stored and computed in integer kopecks) alongside an explicit explanation of why the final total can still adjust, plus filtering across the two shipping waves (`2–3` and `5–7` business days after payment).
- **Working Documents, Billing Details & Notes:** Includes a downloadable PDF invoice (`DEMO-853933` / `invoice-demo.pdf`), open-in-tab preview, dedicated `/documents` and `/requisites` views with one-click copy, persistent buyer comments, bilingual `RU / EN` switching, Light / Dark / Auto themes, and an ink-on-paper `@media print` summary.

## Local Run, Quality Checks & Static Publication

Prerequisites: Node.js 22+ and npm.

```bash
# 1. Install exact dependencies
npm ci

# 2. Start local development server
npm run dev

# 3. Run verification gates
npm run lint          # ESLint 10 + @nuxt/ui semantic token rules
npm run typecheck     # vue-tsc strict TypeScript 6 check
npm run test:run      # Vitest 5 unit + component suites
npm run build         # Production static bundle in dist/
npm run preview       # Serve dist/ locally to inspect built routes and assets
```

### Reproducible Static Publication (GitHub Pages & Any Static Host)

The project uses relative asset paths (`VITE_BASE_PATH=./`) and hash routing (`VITE_ROUTER_MODE=hash`) by default, so the built `dist/` bundle runs cleanly from a root domain, subpath (`/buyer-cabinet/`), or any static CDN without CI lock-in or server rewrite rules. For server deployments with SPA fallback rewrites, set `VITE_ROUTER_MODE=history`.

```bash
# Dry-run: builds with VITE_BASE_PATH=./, checks dist/index.html,
# dist/documents/invoice-demo.pdf, and bundled .woff2 fonts without touching remotes
npm run deploy:pages:dry

# Publish: creates a clean orphan gh-pages commit with .nojekyll and 404.html fallback
npm run deploy:pages
```

To target a different Git remote, run `node scripts/deploy-pages.mjs --remote <remote-name>`.

## Technology Choices & Architecture Rationale

| Layer / Tool | Role | Rationale |
| --- | --- | --- |
| `Vue 3.5` + `Vite 8` + `TypeScript 6` | Core SPA runtime & build | Lightweight reactive composition (`<script setup>`), fast Rolldown bundling, strict compile-time contracts (`vue-tsc`) |
| `Tailwind CSS v4` + `@nuxt/ui v4` | Design system & accessible primitives | Reka UI primitives (`UStepper`, `UTimeline`, `UTable`, `UModal`, `UBadge`) paired with semantic design tokens enforced by ESLint |
| `@tanstack/vue-table v8` | Desktop line-item ledger | Deterministic sorting/filtering synchronized with stacked mobile cards via a single Pinia selector |
| `Pinia 4` + `Vue Router 5` | Client state & file-based routing | Typed setup stores (`src/stores/`) and zero-config static route mapping (`src/pages/`) |
| `Zod 4` | Boundary validation | Validates seed data and persisted browser state (`src/data/datasetAdapter.ts`, `src/domain/schemas.ts`) |
| Self-hosted `@fontsource-variable/*` | Typography | Bundles `Manrope`, `Golos Text`, and `JetBrains Mono` (`.woff2`, Cyrillic + Latin) with zero external font CDN calls |
| `Vitest 5` + `@vue/test-utils` | Automated testing | Verifies kopeck arithmetic, status transitions, repository fallbacks, and desktop/mobile parity |

### Layered Codebase Structure

```text
src/
  domain/      Pure types, Zod schemas, kopeck arithmetic, two-axis status presentation
  data/        Synthetic seed dataset (seedOrder.json), 5 scenario presets, dataset adapter
  services/    Async OrderRepository contract + LocalStorageOrderRepository
  stores/      Pinia setup stores (order state, filters, locale, theme)
  components/  Stateless/thin UI blocks (header, scenario bar, hero, lifecycle, table, cards)
  pages/       File-based routes (/, /documents, /requisites, [...path].vue 404 fallback)
```

All UI components read and mutate request state exclusively through `OrderRepository` (`src/services/orderRepository.ts`), allowing a backend HTTP client to replace browser storage without rewriting views or domain rules.

## Buyer Status Model & Transitions

`buyer-cabinet` separates **how the order is progressing operationally** from **where the invoice stands financially**. Combining both into one linear enum breaks down as soon as a preliminary invoice is issued for 9 of 10 items, or when a paid order ships in two waves.

### Processing Axis (`OrderProcessingStatus`)

| Status | Allowed Next States | Buyer Meaning |
| --- | --- | --- |
| `received` | `matching`, `cancelled` | Request logged; manager is verifying stock and supplier equivalents |
| `matching` | `offer_ready`, `cancelled` | Partial match ready (e.g., 9/10 items); pending lines await confirmation |
| `offer_ready` | `confirmed`, `matching`, `cancelled` | All lines matched and priced; final quote ready for buyer confirmation |
| `confirmed` | `shipping`, `cancelled` | Terms confirmed; awaiting warehouse dispatch or payment clearance |
| `shipping` | `completed`, `cancelled` | Dispatched (supports multi-wave shipping ETAs) |
| `completed` | — | Delivered and closed |
| `cancelled` | — | Request closed without fulfillment |

### Payment Axis (`PaymentStatus`)

| Status | Allowed Next States | Buyer Meaning |
| --- | --- | --- |
| `not_invoiced` | `unpaid`, `paid` | No invoice issued yet; PDF download is unavailable |
| `unpaid` | `partially_paid`, `paid` | Preliminary or final invoice issued and awaiting payment |
| `partially_paid` | `paid` | Partial payment posted; remaining balance due |
| `paid` | — | Full payment confirmed |

A single pure selector (`resolveRequestStatusPresentation` in `src/domain/orderStatus.ts`) derives the stepper index, semantic badge colors, icons, action-required callout, next-step guidance, and invoice availability state (`unavailable` | `preliminary` | `ready` | `paid`). A compact scenario bar in the header lets reviewers switch across 5 representative states (`received_no_invoice`, `matching_unpaid`, `offer_ready_unpaid`, `paid_shipping_prep`, `completed_paid`).

## Proposed Backend Architecture (Design Blueprint)

Because UI components depend only on the async `OrderRepository` interface (`loadState`, `selectScenario`, `addComment`, `reset`), transitioning to a live backend requires implementing an `HttpOrderRepository` adapter while keeping domain schemas and view components intact.

### 1. Relational Storage (PostgreSQL)

- `buyers`: organization profile (`id`, `legal_name`, `inn`, `kpp`, `legal_address`, `billing_email`, `created_at`).
- `order_requests`: request header (`id`, `public_number`, `buyer_id`, `processing_status`, `payment_status`, `currency`, `processing_note`, `created_at`, `updated_at`).
- `order_items`: line items (`id`, `request_id`, `position_index`, `client_name`, `supplier_name`, `supplier_sku`, `quantity`, `unit`, `unit_price_kopecks`, `line_total_kopecks`, `shipping_eta`, `status` `matched|pending`). Monetary fields remain `BIGINT` integer kopecks to match the frontend domain contract.
- `order_status_events`: append-only audit log (`id`, `request_id`, `stage`, `actor_type`, `title`, `detail`, `created_at`) powering the request timeline.
- `invoices`: immutable invoice versions (`id`, `request_id`, `invoice_number`, `kind` `preliminary|final`, `total_kopecks`, `object_key`, `sha256`, `superseded_by`, `issued_at`).
- `order_comments`: buyer/manager thread (`id`, `request_id`, `author_role`, `author_id`, `body`, `created_at`).

### 2. REST API Contract

- `GET /api/v1/requests/:publicToken` — returns the validated `OrderRequest` aggregate (header, items, payer details, active invoice metadata, timeline, comments).
- `POST /api/v1/requests/:publicToken/comments` — appends a buyer question/comment with request-level rate limiting and returns the updated comment resource.
- `GET /api/v1/requests/:publicToken/invoices/:invoiceId/download` — authorizes request ownership and returns either a short-lived pre-signed S3 URL or streams the PDF with `Content-Disposition: attachment` and `Cache-Control: private, no-store`.
- `POST /api/v1/internal/erp/sync` — internal webhook endpoint accepting ERP/accounting updates (item matches, status transitions, payment confirmations) protected by HMAC signatures and `Idempotency-Key` deduplication.

### 3. Access Control & Security

- **Buyer Access:** Two supported paths depending on B2B onboarding:
  1. **Signed opaque magic-link tokens** (`256-bit` random token hashed with SHA-256 at rest, scoped to one `order_request` with configurable TTL and revocation) for zero-login invoice/status viewing.
  2. **OIDC / B2B session cookies** (`HttpOnly`, `Secure`, `SameSite=Lax`) carrying `buyer_id` tenant claims enforced at the repository/SQL query level (RBAC + row-level tenant isolation so buyers can never read or comment on another organization's requests).
- **Hardening:** Strict Zod/OpenAPI payload validation, CSRF protection on cookie-authenticated mutations, per-IP and per-token rate limits on comment and download endpoints, and immutable audit logging for every status/payment change.

### 4. Invoice Generation & Versioning

- **Asynchronous Worker:** When ERP sync updates matched lines or transitions `matching -> offer_ready`, an outbox event triggers a deterministic HTML-to-PDF worker.
- **Immutable Snapshots:** Each generated PDF is stored in S3-compatible object storage under a content-addressed key with a recorded SHA-256 checksum. Re-pricing pending items creates a new invoice version and marks any earlier preliminary invoice as `superseded_by` without mutating historical files.

## Prototype Scope & Limitations

- **Synthetic Data & Sample PDF:** The deployed static application uses synthetic fixture data (`src/data/seedOrder.json`, request `№853933`, `131 786,00 ₽` across 9 matched + 1 pending item) and a static sample PDF (`public/documents/invoice-demo.pdf`) clearly marked as non-payable.
- **Browser-Local Persistence:** Scenario switches and newly added buyer comments persist locally via `LocalStorageOrderRepository` (`localStorage['buyer-cabinet:request:v1']`) with automatic in-memory fallback when browser storage is restricted.
- **No Live Integrations:** There is no live backend server, ERP synchronization, online acquiring/payment gateway, or multi-user authentication in the static build.

## AI-Assisted Development Note

AI coding assistants were used during this project for architecture exploration, component and test scaffolding, bilingual copy drafting, and automated responsive/contrast inspection. All architectural choices, domain invariants, security boundaries, and outgoing files were reviewed by a human maintainer and verified through deterministic local checks (`eslint`, `vue-tsc`, `vitest`, `vite build`, and headless Chromium rendering across desktop, tablet, mobile, dark mode, and print layouts).

## License

Distributed under the [MIT License](LICENSE). Copyright (c) 2026 hawkxdev.
