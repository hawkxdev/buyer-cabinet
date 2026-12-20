<script setup lang="ts">
import { storeToRefs } from 'pinia'
import {
  classifyShippingWave,
  formatItemLineTotal,
  formatItemUnitPrice
} from '../../domain/money'
import type { OrderItem } from '../../domain/orderTypes'
import { translateShippingEta, translateUnit } from '../../i18n'
import { useUiStore } from '../../stores/ui'

defineProps<{
  items: readonly OrderItem[]
}>()

const emit = defineEmits<{
  resetFilters: []
}>()

const uiStore = useUiStore()
const { locale, messages } = storeToRefs(uiStore)
</script>

<template>
  <div data-testid="positions-mobile-cards">
    <ul
      v-if="items.length > 0"
      class="divide-y divide-default"
    >
      <li
        v-for="item in items"
        :key="item.id"
        class="space-y-3 p-4 sm:px-6"
        :class="
          item.status === 'pending' ? 'border-l-2 border-warning bg-warning/5' : ''
        "
        :data-testid="`mobile-card-${item.id}`"
      >
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-2">
            <span
              class="font-mono text-xs font-medium text-muted tabular-nums"
              :data-testid="`mobile-row-id-${item.id}`"
            >
              #{{ item.id }}
            </span>
            <span
              v-if="item.supplierSku"
              class="rounded border border-default bg-elevated px-1.5 py-0.5 font-mono text-[11px] font-medium text-highlighted tabular-nums"
            >
              {{ item.supplierSku }}
            </span>
          </div>

          <UBadge
            :color="item.status === 'matched' ? 'success' : 'warning'"
            variant="subtle"
            size="sm"
            :icon="
              item.status === 'matched'
                ? 'i-lucide-check-circle-2'
                : 'i-lucide-clock'
            "
            :label="
              item.status === 'matched'
                ? messages.positions.matchedBadge
                : messages.positions.pendingBadge
            "
          />
        </div>

        <div class="min-w-0 space-y-1.5">
          <p class="text-sm leading-snug font-semibold break-words text-highlighted">
            <span class="mr-1.5 text-xs font-normal text-muted">
              {{ messages.positions.clientRequestLabel }}
            </span>
            <span :data-testid="`mobile-item-client-${item.id}`">
              {{ item.clientName }}
            </span>
          </p>

          <div
            v-if="item.status === 'matched'"
            class="flex items-start gap-1.5 text-xs text-default"
          >
            <UIcon
              name="i-lucide-corner-down-right"
              class="mt-0.5 size-3.5 shrink-0 text-muted"
              aria-hidden="true"
            />
            <span class="min-w-0 break-words">{{ item.supplierName }}</span>
          </div>

          <div
            v-else
            class="flex items-center gap-1.5 text-xs text-muted"
          >
            <UIcon
              name="i-lucide-clock"
              class="size-3.5 shrink-0 text-warning"
              aria-hidden="true"
            />
            <span class="min-w-0 break-words">
              {{ messages.positions.pendingSupplierPlaceholder }}
            </span>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3 border-t border-muted pt-2.5 text-xs">
          <div class="min-w-0 space-y-1">
            <p class="font-mono font-medium text-highlighted tabular-nums">
              {{ item.quantity }} {{ translateUnit(item.unit, locale) }}
            </p>
            <p
              v-if="item.status === 'matched'"
              class="flex items-start gap-1 text-muted"
            >
              <UIcon
                :name="
                  classifyShippingWave(item.shippingEta) === 'fast'
                    ? 'i-lucide-zap'
                    : 'i-lucide-truck'
                "
                class="mt-0.5 size-3.5 shrink-0"
                :class="
                  classifyShippingWave(item.shippingEta) === 'fast'
                    ? 'text-primary'
                    : 'text-muted'
                "
                aria-hidden="true"
              />
              <span class="min-w-0 break-words">
                {{
                  translateShippingEta(item.shippingEta, locale) ??
                    messages.positions.pendingEta
                }}
              </span>
            </p>
            <p
              v-else
              class="text-muted"
            >
              {{ messages.positions.pendingEta }}
            </p>
          </div>

          <div class="min-w-0 space-y-0.5 text-right">
            <template v-if="item.status === 'matched'">
              <p class="font-mono text-sm font-semibold text-highlighted tabular-nums">
                {{ formatItemLineTotal(item, locale) ?? '—' }}
              </p>
              <p class="font-mono text-xs text-muted tabular-nums">
                {{ formatItemUnitPrice(item, locale) ?? '—' }} /
                {{ translateUnit(item.unit, locale) }}
              </p>
            </template>
            <template v-else>
              <p class="font-mono text-sm font-medium text-muted tabular-nums">
                —
              </p>
              <p class="text-xs text-muted">
                {{ messages.positions.pendingPrice }}
              </p>
            </template>
          </div>
        </div>
      </li>
    </ul>

    <div
      v-else
      class="mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-10 text-center"
      data-testid="positions-mobile-empty"
    >
      <span class="flex size-10 items-center justify-center rounded-full border border-default bg-elevated text-muted">
        <UIcon
          name="i-lucide-search-x"
          class="size-5"
          aria-hidden="true"
        />
      </span>
      <div class="space-y-1">
        <p class="text-sm font-semibold text-highlighted">
          {{ messages.positions.emptyTitle }}
        </p>
        <p class="text-xs leading-relaxed text-muted">
          {{ messages.positions.emptyDescription }}
        </p>
      </div>
      <UButton
        color="neutral"
        variant="outline"
        size="sm"
        icon="i-lucide-rotate-ccw"
        class="min-h-11"
        data-testid="positions-mobile-empty-reset"
        @click="emit('resetFilters')"
      >
        {{ messages.positions.resetFilters }}
      </UButton>
    </div>
  </div>
</template>
