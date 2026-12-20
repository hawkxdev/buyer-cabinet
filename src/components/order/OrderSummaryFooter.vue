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
const { request, totals, invoiceUrl } = storeToRefs(orderStore)

const summaryTitle = computed(() => {
  if (totals.value.isPreliminary || totals.value.matchedCount === 0) {
    return messages.value.positions.preliminarySummaryTitle
  }
  return messages.value.positions.finalSummaryTitle
})

const totalDisplay = computed(() => {
  if (totals.value.matchedCount === 0) {
    return messages.value.paymentCard.pendingTotalLabel
  }
  return formatKopecksToRub(totals.value.matchedTotalKopecks, locale.value)
})

const pendingSummaryLabel = computed(() => {
  const count = totals.value.pendingCount
  if (count <= 0) {
    return null
  }
  const mod10 = count % 10
  const mod100 = count % 100
  let template = messages.value.positions.pendingSummaryMany
  if (mod10 === 1 && mod100 !== 11) {
    template = messages.value.positions.pendingSummaryOne
  } else if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    template = messages.value.positions.pendingSummaryFew
  }
  return formatMessage(template, { count })
})

const preliminaryCaveatText = computed(() =>
  formatMessage(messages.value.positions.preliminarySummaryCaveat, {
    totalSum: formatKopecksToRub(totals.value.matchedTotalKopecks, locale.value)
  })
)
</script>

<template>
  <footer
    class="border-t border-default bg-elevated/40 p-5 sm:p-6"
    data-testid="order-summary-footer"
  >
    <div class="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <div class="min-w-0 space-y-3 lg:max-w-xl">
        <div class="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
          <span class="inline-flex items-center gap-1.5 font-medium text-highlighted">
            <UIcon
              name="i-lucide-check-circle-2"
              class="size-3.5 shrink-0 text-success"
              aria-hidden="true"
            />
            <span>
              {{
                formatMessage(messages.positions.matchedSummary, {
                  matched: totals.matchedCount,
                  total: totals.totalCount
                })
              }}
            </span>
          </span>

          <span
            v-if="pendingSummaryLabel"
            class="inline-flex items-center gap-1.5 font-medium text-default"
          >
            <UIcon
              name="i-lucide-clock"
              class="size-3.5 shrink-0 text-warning"
              aria-hidden="true"
            />
            <span>{{ pendingSummaryLabel }}</span>
          </span>
        </div>

        <div
          v-if="totals.fastWaveCount > 0 || totals.standardWaveCount > 0"
          class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted"
        >
          <span
            v-if="totals.fastWaveCount > 0"
            class="inline-flex items-center gap-1.5"
          >
            <UIcon
              name="i-lucide-zap"
              class="size-3.5 shrink-0 text-primary"
              aria-hidden="true"
            />
            <span>
              {{
                formatMessage(messages.positions.waveBreakdownFast, {
                  count: totals.fastWaveCount
                })
              }}
            </span>
          </span>

          <span
            v-if="totals.standardWaveCount > 0"
            class="inline-flex items-center gap-1.5"
          >
            <UIcon
              name="i-lucide-truck"
              class="size-3.5 shrink-0 text-muted"
              aria-hidden="true"
            />
            <span>
              {{
                formatMessage(messages.positions.waveBreakdownStandard, {
                  count: totals.standardWaveCount
                })
              }}
            </span>
          </span>
        </div>

        <p
          v-if="totals.isPreliminary && totals.matchedCount > 0"
          class="flex items-start gap-2 text-xs leading-relaxed text-muted"
          data-testid="summary-preliminary-caveat"
        >
          <UIcon
            name="i-lucide-info"
            class="mt-0.5 size-3.5 shrink-0 text-muted"
            aria-hidden="true"
          />
          <span>{{ preliminaryCaveatText }}</span>
        </p>
      </div>

      <div class="flex shrink-0 flex-col items-start gap-3 sm:flex-row sm:items-end lg:flex-col lg:items-end">
        <div class="space-y-0.5 sm:text-left lg:text-right">
          <p class="text-xs font-medium text-muted">
            {{ summaryTitle }}
          </p>
          <p
            class="font-mono text-2xl font-semibold text-highlighted tabular-nums"
            data-testid="summary-footer-total"
          >
            {{ totalDisplay }}
          </p>
        </div>

        <UButton
          v-if="request.invoice && invoiceUrl"
          color="primary"
          variant="outline"
          size="md"
          icon="i-lucide-download"
          class="min-h-11 print:hidden"
          :href="invoiceUrl"
          :download="request.invoice.filename"
          external
          :label="messages.paymentCard.downloadPdf"
          data-testid="summary-download-invoice-btn"
        />
      </div>
    </div>
  </footer>
</template>
