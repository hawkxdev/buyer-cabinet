<script setup lang="ts">
import { storeToRefs } from 'pinia'
import ScenarioSwitcherBar from '../components/layout/ScenarioSwitcherBar.vue'
import OrderHeroCard from '../components/order/OrderHeroCard.vue'
import OrderLifecycleSection from '../components/order/OrderLifecycleSection.vue'
import OrderCommentsCard from '../components/order/OrderCommentsCard.vue'
import OrderSummaryFooter from '../components/order/OrderSummaryFooter.vue'
import PaymentAndInvoiceCard from '../components/order/PaymentAndInvoiceCard.vue'
import PositionsDesktopTable from '../components/order/PositionsDesktopTable.vue'
import PositionsMobileCards from '../components/order/PositionsMobileCards.vue'
import PositionsToolbar from '../components/order/PositionsToolbar.vue'
import { formatMessage } from '../i18n'
import { useOrderStore } from '../stores/order'
import { useUiStore } from '../stores/ui'

const uiStore = useUiStore()
const orderStore = useOrderStore()
const { messages } = storeToRefs(uiStore)
const { totals, filteredItems } = storeToRefs(orderStore)
</script>

<template>
  <div class="space-y-6">
    <div class="space-y-3">
      <ScenarioSwitcherBar class="print:hidden" />
      <OrderHeroCard />
    </div>

    <div class="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      <OrderLifecycleSection class="min-w-0 lg:col-span-8" />
      <PaymentAndInvoiceCard class="min-w-0 lg:col-span-4" />
    </div>

    <section
      aria-labelledby="positions-heading"
      class="overflow-hidden rounded-xl border border-default bg-default"
      data-testid="positions-ledger-section"
    >
      <div class="flex flex-wrap items-start justify-between gap-3 border-b border-default p-5 sm:p-6">
        <div class="min-w-0 space-y-1">
          <div class="flex flex-wrap items-center gap-2.5">
            <h2
              id="positions-heading"
              class="text-lg font-semibold tracking-tight text-highlighted sm:text-xl"
            >
              {{ messages.positions.sectionTitle }}
            </h2>
            <UBadge
              :color="totals.pendingCount > 0 ? 'warning' : 'success'"
              variant="subtle"
              size="sm"
              class="font-mono tabular-nums"
              :label="
                formatMessage(messages.positions.matchedRatioBadge, {
                  matched: totals.matchedCount,
                  total: totals.totalCount
                })
              "
              data-testid="positions-matched-ratio"
            />
          </div>
          <p class="text-xs leading-relaxed text-muted sm:text-sm">
            {{ messages.positions.sectionSubtitle }}
          </p>
        </div>
      </div>

      <PositionsToolbar class="print:hidden" />

      <PositionsDesktopTable
        :items="filteredItems"
        class="hidden lg:block print:block"
        @reset-filters="orderStore.resetFilters()"
      />

      <PositionsMobileCards
        :items="filteredItems"
        class="lg:hidden print:hidden"
        @reset-filters="orderStore.resetFilters()"
      />

      <OrderSummaryFooter />
    </section>

    <OrderCommentsCard />
  </div>
</template>
