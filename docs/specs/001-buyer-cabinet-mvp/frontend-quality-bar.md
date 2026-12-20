# Frontend Quality Bar: Buyer Cabinet

**Date:** 2026-12-20
**Scope:** Interface stages (Stages 2–4) and final release verification (Stage 5) of `buyer-cabinet`
**Architecture Reference:** [ADR-0001](../../adr/0001-frontend-stack-and-architecture.md) · [Implementation Plan](plan.md)

## 1. Visual Direction ("Precision Supply Ledger")

### Named References (Observed 2026-12-20)

| Reference | What It Contributed | What Was Rejected |
| --- | --- | --- |
| **Stripe Customer Portal & Invoices** | Calm single-sheet invoice layout, crisp 1px section dividers, unambiguous payment state paired with one primary PDF download CTA, monospace tabular figures | Subscription-centric marketing upsells and heavy multi-column footer chrome |
| **Ramp / Mercury** | Warm neutral architectural surface hierarchy, high-contrast status pills pairing icon + text, executive KPI strip separated by hairlines | Dense treasury charts and decorative sparklines unrelated to single-request review |
| **Linear** | Tight typographic scale, keyboard-first calm density, restrained semantic surface tokens in both light and dark modes | Dark-only neon/violet accent glow and developer-centric command jargon |
| **`nuxt-ui-templates/dashboard-vue` (`2ccfd1f9`, MIT)** | Pure Vite 8 + Vue Router 5 + `@nuxt/ui v4` + Tailwind v4 + `@tanstack/vue-table v8` `UTable` framing and toast/clipboard patterns | Remote demo API fetches and seller-admin sidebar navigation |
| **`medusajs/nextjs-starter-medusa` (MIT)** | Buyer-centric order hierarchy (request summary -> statuses -> line items -> totals -> documents) | React/Next.js stack and consumer-storefront hero imagery |

### One Strong Visual Decision Per Main Screen

- **Request Workspace (`/`):** Executive ledger sheet on a warm stone canvas (`#f5f4f0` light / `#101216` dark) with two explicitly decoupled status axes (Processing vs Payment) and a single deep-teal Tier-1 CTA (`Скачать счёт (PDF)` / `Download invoice (PDF)`).
- **Line Items Ledger (`/`):** Paired two-line mapping (`Buyer request` -> `Supplier match + monospace SKU`) on desktop table and mobile cards sharing one store slice, with calm non-error treatment of pending item #10 (never `0 ₽`, never red error styling).
- **Documents (`/documents`):** Invoice-first document shelf with clear fictional-invoice notice, direct download, open-in-tab preview, and ink-on-paper print trigger.
- **Billing Details (`/requisites`):** Structured key-value legal entity ledger with one-click copy controls and live toast confirmation.

### Typography, Color, Spacing, Elevation & Motion

- **Typography (self-hosted WOFF2, zero external CDNs, verified Cyrillic + Latin coverage):**
  - Headings (`h1`–`h3`): `Manrope Variable` (`@fontsource-variable/manrope`), tight tracking (`-0.02em`).
  - Body, controls, tables: `Golos Text Variable` (`@fontsource-variable/golos-text`).
  - IDs, SKUs, INN/KPP, monetary amounts: `JetBrains Mono Variable` (`@fontsource-variable/jetbrains-mono`) with `tabular-nums`.
- **Color Tokens (`@nuxt/ui v4` semantic layer, zero raw palette classes in templates):**
  - Primary accent: deep institutional teal (`primary: 'teal'`, light `--ui-primary: var(--color-teal-700)` `#0f766e` >= 5.4:1 white-on-teal; dark `var(--color-teal-400)` with dark inverted ink) reserved strictly for the sole Tier-1 CTA and active navigation/stepper states.
  - Neutral surfaces: warm architectural stone (`neutral: 'stone'`, light canvas `#f5f4f0`, sheet `#ffffff`, hairline `#e4e0d8`; dark canvas `#101216`, sheet `#171a1f`, hairline `#2a303a`).
  - Semantic warning: high-contrast `amber` (`warning: 'amber'`, light `--ui-warning: var(--color-amber-700)` >= 5.0:1 on cream/white; dark `var(--color-amber-400)`), with alert body copy always set in `text-highlighted` / `text-default`.
- **Spacing & Elevation:** 4px spatial rhythm (`p-5 sm:p-6`, `gap-5`/`gap-6`). Single elevation strategy: crisp 1px hairline borders (`border border-default`) and surface contrast between canvas (`bg-muted`) and sheet (`bg-default`) — no shadow soup or nested card-in-card borders.
- **Motion:** Functional state transitions only; `prefers-reduced-motion: reduce` collapses animation/transition duration to `0.01ms` and disables smooth scroll while preserving all status meaning.

## 2. Fundamentals Verification Matrix

- **Viewports (real Chromium emulation, verified `documentElement.clientWidth`):**
  - Desktop: `1440×900`
  - Tablet: `1024×768`, `768×1024`
  - Mobile: `390×844` (2x DPR, touch), `360×707` (2x DPR, touch)
  - Narrow overflow floor: `320×568` (attempted horizontal scroll `window.scrollTo(9999, 0)` must yield `window.scrollX === 0`, and visible navigation/brand controls must not clip)
- **Locales:** `ru` (default) and `en`, live switcher in top bar persisted in `localStorage['buyer-cabinet:locale']`, updating `<html lang>`, `<title>`, `@nuxt/ui` `<UApp :locale>`, and all rendered copy/dates/currency formatting (`Intl` / exact kopeck formatter with `\u00A0` currency glue).
- **Themes:** `light`, `dark`, `auto` (system) via `@vueuse/core` `useColorMode` synced with blocking `<head>` script (`try/catch`), `color-scheme` property, zero FOUC on reload, and independent verification in both light and dark themes.
- **Accessibility (WCAG 2.2 AA target):**
  - Text contrast >= `4.5:1`; large text & UI borders/icons >= `3:1` (verified programmatically in light and dark themes).
  - Status always communicated by text + icon + semantic tint (legible in greyscale, WCAG 1.4.1).
  - Touch targets >= `44×44` CSS px on mobile (`min-h-11`), >= `24×24` CSS px minimum everywhere.
  - Visible unobscured keyboard focus (`focus-visible:outline-2`), zero native `window.alert` / `window.confirm` / `window.prompt` dialogs (use `<UModal>`), live region (`role="status"`) on dynamic updates, `aria-current="page"` / `aria-current="step"`.
- **Performance & Platform:**
  - Core Web Vitals budget on preview build: `LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`.
  - Self-hosted `.woff2` fonts (Cyrillic + Latin subsets), zero external font CDN requests, route-level code splitting, static `public/documents/invoice-demo.pdf` returning HTTP `200`.
  - Public metadata: `<title>`, `<meta name="description">`, Open Graph tags (`og:title`, `og:description`, `og:type`, `og:image`), `theme-color`, `favicon`, `manifest.webmanifest`, and working fallback not-found route (`src/pages/[...path].vue`).
- **Architecture Boundary:** All order state and mutations remain behind the async `OrderRepository` interface (`src/services/orderRepository.ts`) with Zod boundary validation so a backend API can replace browser storage without touching UI components.

## 3. Project Slop Watchlist

| Generated-Default Trap | Concrete Replacement in `buyer-cabinet` |
| --- | --- |
| Generic `Inter` + default Tailwind `blue-500` / `slate` palette | `Manrope` + `Golos Text` + `JetBrains Mono` + warm `stone` canvas + deep `teal-700` accent |
| Low-contrast yellow-on-cream `warning` badges and alerts (`#eab308` on cream) | `warning: 'amber'` with `--ui-warning: var(--color-amber-700)` in light mode and `text-highlighted`/`text-default` alert body copy |
| Bright turquoise `teal-500` primary CTA failing 4.5:1 white-text contrast | Deep institutional `teal-700` (`#0f766e`, `5.47:1` with white text) in light mode |
| Nested card-in-card border soup (`card -> bordered box -> bordered box`) | Single 1px sheet with crisp internal horizontal hairlines (`border-t border-default` / `divide-y`) |
| Rainbow pill walls / multiple solid primary buttons on one screen | One solid `primary` Tier-1 CTA (`Скачать счёт (PDF)`); secondary controls use outline/ghost tiers |
| Pending item #10 displayed as `0 ₽`, empty blank, or red error row | Calm amber/neutral `Ожидает подбора` badge with clock icon + `Цена и срок уточняются` copy |
| Orphan scenario chip wrapping onto a second line on desktop (`1440px`) or truncated nav/brand at `768px`/`320px` | Compact single-row 5-scenario labels at `1440px`, adaptive theme label (`hidden lg:inline`), and untruncated 3-tab mobile navigation down to `320px` |
| Monospace applied to regular UI labels or decorative gradients/glows | `font-mono tabular-nums` reserved strictly for IDs, SKUs, INN/KPP, and numeric/monetary figures; zero gradients or decorative glow |
| Demo slop in the interface ("демо-данные", "демо-прототип", "учебные данные", "вымышленные реквизиты", repeated disclaimers, giant top demo-control cards) | Zero meta-disclaimers or "demo/prototype" labels in UI chrome; keep one compact utility stage strip without helper bloat, state important product facts once where the user acts, and keep project disclosures in `README.md` / `README.ru.md` only |
