<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { formatKopecksToRub } from '../../domain/money'
import { formatMessage } from '../../i18n'
import { useOrderStore } from '../../stores/order'
import { useUiStore } from '../../stores/ui'

const uiStore = useUiStore()
const orderStore = useOrderStore()
const { locale, messages } = storeToRefs(uiStore)
const { request, totals, invoiceUrl, statusPresentation } = storeToRefs(orderStore)

const totalLabel = computed(() => {
  if (totals.value.isPreliminary || totals.value.matchedCount === 0) {
    return messages.value.paymentCard.preliminaryTotalLabel
  }
  return messages.value.paymentCard.finalTotalLabel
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
</script>

<template>
  <aside
    aria-labelledby="payment-card-heading"
    class="rounded-xl border border-default bg-default p-5 sm:p-6 lg:sticky lg:top-24 print:static"
  >
    <div class="flex flex-wrap items-start justify-between gap-2">
      <h2
        id="payment-card-heading"
        class="text-base font-semibold tracking-tight text-highlighted sm:text-lg"
      >
        {{ messages.paymentCard.title }}
      </h2>

      <UBadge
        :color="statusPresentation.payment.color"
        variant="subtle"
        size="md"
        :icon="statusPresentation.payment.icon"
        :label="statusPresentation.payment.label"
        data-testid="payment-card-badge"
      />
    </div>

    <div class="mt-4 border-t border-default pt-4">
      <p class="text-xs font-medium text-muted">
        {{ totalLabel }}
      </p>
      <p
        class="mt-1 font-mono text-2xl font-semibold text-highlighted tabular-nums"
        data-testid="payment-card-total"
      >
        {{ totalFormatted }}
      </p>

      <div
        v-if="totals.isPreliminary && totals.matchedCount > 0"
        class="mt-3 rounded-r-md border-l-2 border-warning bg-warning/10 px-3 py-2.5 text-xs leading-relaxed text-default"
        data-testid="payment-preliminary-caveat"
      >
        <p class="font-medium text-highlighted">
          {{
            formatMessage(messages.paymentCard.preliminaryCaveat, {
              matched: totals.matchedCount,
              total: totals.totalCount
            })
          }}
        </p>
        <p class="mt-1 text-muted">
          {{ messages.paymentCard.preliminaryItemNote }}
        </p>
      </div>
    </div>

    <div class="mt-4 space-y-2 border-t border-default pt-4">
      <template v-if="request.invoice">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs text-muted">
            {{ messages.paymentCard.invoiceNumberLabel }}
          </span>
          <UBadge
            :color="invoiceStateColor"
            variant="subtle"
            size="sm"
            :label="messages.paymentCard.states[statusPresentation.invoiceState]"
          />
        </div>

        <p class="font-mono text-sm font-semibold text-highlighted tabular-nums">
          {{ request.invoice.number }}
        </p>

        <p class="text-xs text-muted">
          {{ messages.paymentCard.fileLabel }}:
          <span class="font-mono text-default">{{ request.invoice.filename }}</span>
        </p>
      </template>

      <template v-else>
        <div class="flex items-start gap-2.5">
          <UIcon
            name="i-lucide-file-minus"
            class="mt-0.5 size-4 shrink-0 text-muted"
            aria-hidden="true"
          />
          <div class="space-y-1">
            <p class="text-sm font-medium text-highlighted">
              {{ messages.paymentCard.noInvoiceYet }}
            </p>
            <p class="text-xs leading-relaxed text-muted">
              {{ messages.documents.invoiceUnavailableDescription }}
            </p>
          </div>
        </div>
      </template>
    </div>

    <div class="mt-4 space-y-2.5 border-t border-default pt-4 print:hidden">
      <UButton
        v-if="request.invoice && invoiceUrl"
        color="primary"
        variant="solid"
        size="lg"
        block
        icon="i-lucide-download"
        class="min-h-11"
        :href="invoiceUrl"
        :download="request.invoice.filename"
        external
        :label="messages.paymentCard.downloadPdf"
        data-testid="download-invoice-btn"
      />
      <UButton
        v-else
        color="primary"
        variant="solid"
        size="lg"
        block
        icon="i-lucide-download"
        class="min-h-11"
        disabled
        :label="messages.paymentCard.downloadPdf"
        data-testid="download-invoice-disabled"
      />

      <UButton
        v-if="request.invoice && invoiceUrl"
        color="neutral"
        variant="outline"
        size="md"
        block
        icon="i-lucide-external-link"
        class="min-h-11"
        :href="invoiceUrl"
        target="_blank"
        rel="noopener noreferrer"
        external
        :label="messages.paymentCard.openPdf"
        data-testid="open-invoice-btn"
      />

      <UButton
        color="neutral"
        variant="ghost"
        size="md"
        block
        icon="i-lucide-folder-open"
        class="min-h-11"
        to="/documents"
        :label="messages.hero.openDocuments"
      />

      <UButton
        color="neutral"
        variant="ghost"
        size="md"
        block
        icon="i-lucide-printer"
        class="min-h-11 print:hidden"
        :label="messages.paymentCard.printSummary"
        data-testid="payment-print-btn"
        @click="handlePrint"
      />
    </div>
  </aside>
</template>
