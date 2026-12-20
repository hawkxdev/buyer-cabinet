<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { formatKopecksToRub } from '../domain/money'
import { formatMessage } from '../i18n'
import { useOrderStore } from '../stores/order'
import { useUiStore } from '../stores/ui'

const uiStore = useUiStore()
const orderStore = useOrderStore()
const { locale, messages } = storeToRefs(uiStore)
const { request, totals, invoiceUrl, statusPresentation } = storeToRefs(orderStore)

const invoiceStateColor = computed(() => {
  switch (statusPresentation.value.invoiceState) {
    case 'paid':
      return 'success' as const
    case 'ready':
      return 'primary' as const
    case 'preliminary':
      return 'warning' as const
    default:
      return 'neutral' as const
  }
})

const totalFormatted = computed(() => {
  if (totals.value.matchedCount === 0) {
    return messages.value.paymentCard.pendingTotalLabel
  }
  return formatKopecksToRub(totals.value.matchedTotalKopecks, locale.value)
})

function handlePrint(): void {
  if (typeof window !== 'undefined' && typeof window.print === 'function') {
    window.print()
  }
}
</script>

<template>
  <div class="space-y-6">
    <div class="print:hidden">
      <UButton
        to="/"
        color="neutral"
        variant="ghost"
        size="sm"
        icon="i-lucide-arrow-left"
        class="min-h-11 sm:min-h-9"
        :label="formatMessage(messages.notFound.backToRequest, { number: request.number })"
        data-testid="docs-back-link"
      />
    </div>

    <header class="flex flex-wrap items-start justify-between gap-4 print:hidden">
      <div class="min-w-0 space-y-1">
        <h1 class="text-2xl font-semibold tracking-tight text-highlighted sm:text-3xl">
          {{ messages.documents.title }}
        </h1>
        <p class="text-sm text-muted">
          {{ formatMessage(messages.documents.subtitle, { number: request.number }) }}
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <UBadge
          :color="statusPresentation.processing.color"
          variant="subtle"
          size="md"
          :icon="statusPresentation.processing.icon"
          :label="statusPresentation.processing.label"
          data-testid="docs-processing-badge"
        />
        <UBadge
          :color="statusPresentation.payment.color"
          variant="subtle"
          size="md"
          :icon="statusPresentation.payment.icon"
          :label="statusPresentation.payment.label"
          data-testid="docs-payment-badge"
        />
      </div>
    </header>

    <section
      aria-labelledby="documents-registry-heading"
      class="divide-y divide-default overflow-hidden rounded-xl border border-default bg-default print:hidden"
    >
      <h2
        id="documents-registry-heading"
        class="sr-only"
      >
        {{ messages.documents.title }}
      </h2>

      <!-- Invoice document row -->
      <div
        class="p-5 sm:p-6"
        data-testid="docs-invoice-row"
      >
        <template v-if="request.invoice && invoiceUrl">
          <div class="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div class="min-w-0 space-y-2">
              <div class="flex flex-wrap items-center gap-2.5">
                <h3 class="text-base font-semibold text-highlighted sm:text-lg">
                  {{ messages.documents.invoiceCardTitle }}
                </h3>
                <UBadge
                  :color="invoiceStateColor"
                  variant="subtle"
                  size="sm"
                  :label="messages.paymentCard.states[statusPresentation.invoiceState]"
                  data-testid="docs-invoice-state-badge"
                />
              </div>

              <div class="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span class="font-mono text-sm font-semibold text-highlighted tabular-nums">
                  {{ request.invoice.number }}
                </span>
                <span class="font-mono text-lg font-semibold text-highlighted tabular-nums">
                  {{ totalFormatted }}
                </span>
                <span class="font-mono text-xs text-muted">
                  {{ request.invoice.filename }}
                </span>
              </div>

              <p
                v-if="totals.isPreliminary && totals.matchedCount > 0"
                class="max-w-2xl rounded-r-md border-l-2 border-warning bg-warning/10 px-3 py-2 text-xs leading-relaxed text-default"
                data-testid="docs-invoice-preliminary-note"
              >
                {{
                  formatMessage(messages.documents.invoicePreliminaryNote, {
                    matched: totals.matchedCount,
                    total: totals.totalCount
                  })
                }}
              </p>
            </div>

            <div class="flex shrink-0 flex-wrap gap-2.5">
              <UButton
                color="primary"
                variant="solid"
                icon="i-lucide-download"
                class="min-h-11"
                :href="invoiceUrl"
                :download="request.invoice.filename"
                external
                :label="messages.documents.downloadAction"
                data-testid="docs-download-invoice-btn"
              />
              <UButton
                color="neutral"
                variant="outline"
                icon="i-lucide-external-link"
                class="min-h-11"
                :href="invoiceUrl"
                target="_blank"
                rel="noopener noreferrer"
                external
                :label="messages.documents.openAction"
                data-testid="docs-open-invoice-btn"
              />
            </div>
          </div>
        </template>

        <template v-else>
          <div
            class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"
            data-testid="docs-invoice-unavailable"
          >
            <div class="flex items-start gap-3">
              <span class="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg border border-default bg-elevated text-muted">
                <UIcon
                  name="i-lucide-file-minus"
                  class="size-4"
                  aria-hidden="true"
                />
              </span>
              <div class="space-y-1">
                <h3 class="text-base font-semibold text-highlighted">
                  {{ messages.documents.invoiceUnavailableTitle }}
                </h3>
                <p class="text-sm leading-relaxed text-muted">
                  {{ messages.documents.invoiceUnavailableDescription }}
                </p>
              </div>
            </div>

            <UButton
              to="/"
              color="neutral"
              variant="ghost"
              size="sm"
              icon="i-lucide-arrow-left"
              class="min-h-11 shrink-0 sm:min-h-9"
              :label="formatMessage(messages.notFound.backToRequest, { number: request.number })"
            />
          </div>
        </template>
      </div>

      <!-- Printable request summary row -->
      <div
        class="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
        data-testid="docs-print-row"
      >
        <div class="min-w-0 space-y-1">
          <h3 class="text-base font-semibold text-highlighted">
            {{ messages.documents.printSectionTitle }}
          </h3>
          <p class="max-w-2xl text-sm leading-relaxed text-muted">
            {{ formatMessage(messages.documents.printSectionDescription, { number: request.number }) }}
          </p>
        </div>

        <UButton
          color="neutral"
          variant="outline"
          icon="i-lucide-printer"
          class="min-h-11 shrink-0"
          :label="messages.documents.printAction"
          data-testid="docs-print-btn"
          @click="handlePrint"
        />
      </div>
    </section>

    <!-- Clean light-paper summary shown when printing directly from /documents -->
    <section
      class="hidden space-y-5 rounded-xl border border-default bg-default p-6 print:block"
      data-testid="docs-print-summary"
    >
      <div class="flex items-start justify-between gap-4 border-b border-default pb-4">
        <div>
          <p class="text-xs font-semibold tracking-wider text-muted uppercase">
            {{ messages.app.title }}
          </p>
          <h2 class="mt-1 text-xl font-semibold text-highlighted">
            {{ formatMessage(messages.documents.printHeaderTitle, { number: request.number }) }}
          </h2>
        </div>

        <div class="text-right text-xs text-muted">
          <p>{{ statusPresentation.processing.label }}</p>
          <p class="mt-0.5 font-medium text-highlighted">
            {{ statusPresentation.payment.label }}
          </p>
        </div>
      </div>

      <dl class="grid grid-cols-2 gap-4 text-sm">
        <div>
          <dt class="text-xs font-medium text-muted">
            {{ messages.documents.printPayerLabel }}
          </dt>
          <dd class="mt-1 font-medium text-highlighted">
            {{ request.payer.name }}
          </dd>
          <dd class="mt-0.5 font-mono text-xs text-muted tabular-nums">
            {{ messages.requisites.fields.inn }} {{ request.payer.inn }} ·
            {{ messages.requisites.fields.kpp }} {{ request.payer.kpp }}
          </dd>
          <dd class="mt-0.5 text-xs text-muted">
            {{ request.payer.address }} · {{ request.payer.email }}
          </dd>
        </div>

        <div class="text-right">
          <dt class="text-xs font-medium text-muted">
            {{ messages.documents.printInvoiceLabel }}
          </dt>
          <dd class="mt-1 font-mono font-semibold text-highlighted tabular-nums">
            {{ request.invoice ? `${request.invoice.number} (${request.invoice.filename})` : messages.paymentCard.noInvoiceYet }}
          </dd>
          <dt class="mt-2 text-xs font-medium text-muted">
            {{ messages.documents.printTotalLabel }}
          </dt>
          <dd class="mt-0.5 font-mono text-lg font-semibold text-highlighted tabular-nums">
            {{ totalFormatted }}
          </dd>
        </div>
      </dl>
    </section>
  </div>
</template>
