<script setup lang="ts">
import { computed, h } from 'vue'
import { storeToRefs } from 'pinia'
import type { TableColumn, TableRow } from '@nuxt/ui'
import UBadge from '@nuxt/ui/components/Badge.vue'
import UIcon from '@nuxt/ui/components/Icon.vue'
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

const tableMeta = {
  class: {
    tr: (row: TableRow<OrderItem>) =>
      row.original.status === 'pending' ? 'bg-warning/5' : ''
  }
}

const columns = computed<TableColumn<OrderItem>[]>(() => {
  const pos = messages.value.positions
  const currentLocale = locale.value

  return [
    {
      id: 'index',
      header: () => pos.columns.index,
      meta: {
        class: {
          th: 'w-12',
          td: 'w-12 font-mono text-xs text-muted tabular-nums'
        }
      },
      cell: ({ row }) =>
        h(
          'span',
          { 'data-testid': `desktop-row-id-${row.original.id}` },
          `#${row.original.id}`
        )
    },
    {
      id: 'itemMapping',
      header: () => pos.columns.itemMapping,
      meta: {
        class: {
          th: 'min-w-0',
          td: 'min-w-0'
        }
      },
      cell: ({ row }) => {
        const item = row.original
        const requestLine = h(
          'p',
          { class: 'text-sm font-medium text-highlighted break-words' },
          [
            h(
              'span',
              { class: 'mr-1.5 text-xs font-normal text-muted' },
              pos.clientRequestLabel
            ),
            h(
              'span',
              { 'data-testid': `desktop-item-client-${item.id}` },
              item.clientName
            )
          ]
        )

        const supplierLine =
          item.status === 'matched'
            ? h(
                'div',
                {
                  class:
                    'flex items-start gap-1.5 text-xs text-default'
                },
                [
                  h(UIcon, {
                    name: 'i-lucide-corner-down-right',
                    class: 'mt-0.5 size-3.5 shrink-0 text-muted',
                    'aria-hidden': 'true'
                  }),
                  h('div', { class: 'min-w-0 flex-1' }, [
                    h('span', { class: 'break-words' }, item.supplierName ?? ''),
                    item.supplierSku
                      ? h(
                          'span',
                          {
                            class:
                              'ml-1.5 inline-flex align-middle rounded border border-default bg-elevated px-1.5 py-0.5 font-mono text-[11px] font-medium text-highlighted tabular-nums'
                          },
                          item.supplierSku
                        )
                      : null
                  ])
                ]
              )
            : h(
                'div',
                { class: 'flex items-center gap-1.5 text-xs text-muted' },
                [
                  h(UIcon, {
                    name: 'i-lucide-clock',
                    class: 'size-3.5 shrink-0 text-warning',
                    'aria-hidden': 'true'
                  }),
                  h('span', pos.pendingSupplierPlaceholder)
                ]
              )

        return h('div', { class: 'space-y-1.5' }, [requestLine, supplierLine])
      }
    },
    {
      id: 'quantity',
      header: () => h('span', { class: 'block text-right' }, pos.columns.quantity),
      meta: {
        class: {
          th: 'w-24 text-right',
          td: 'w-24 text-right font-mono text-sm text-highlighted tabular-nums'
        }
      },
      cell: ({ row }) =>
        `${row.original.quantity} ${translateUnit(row.original.unit, currentLocale)}`
    },
    {
      id: 'priceAndTotal',
      header: () =>
        h('span', { class: 'block text-right' }, pos.columns.priceAndTotal),
      meta: {
        class: {
          th: 'w-44 text-right',
          td: 'w-44 text-right'
        }
      },
      cell: ({ row }) => {
        const item = row.original
        if (item.status === 'pending') {
          return h('div', { class: 'space-y-0.5' }, [
            h(
              'p',
              { class: 'font-mono text-sm font-medium text-muted tabular-nums' },
              '—'
            ),
            h('p', { class: 'text-xs text-muted' }, pos.pendingPrice)
          ])
        }

        const lineTotal = formatItemLineTotal(item, currentLocale) ?? '—'
        const unitPrice = formatItemUnitPrice(item, currentLocale) ?? '—'
        const unitLabel = translateUnit(item.unit, currentLocale)

        return h('div', { class: 'space-y-0.5' }, [
          h(
            'p',
            {
              class:
                'font-mono text-sm font-semibold text-highlighted tabular-nums'
            },
            lineTotal
          ),
          h(
            'p',
            { class: 'font-mono text-xs text-muted tabular-nums' },
            `${unitPrice} / ${unitLabel}`
          )
        ])
      }
    },
    {
      id: 'shippingEta',
      header: () => pos.columns.shippingEta,
      meta: {
        class: {
          th: 'w-40',
          td: 'w-40'
        }
      },
      cell: ({ row }) => {
        const item = row.original
        if (item.status === 'pending') {
          return h('span', { class: 'text-xs text-muted' }, pos.pendingEta)
        }

        const wave = classifyShippingWave(item.shippingEta)
        const waveLabel =
          wave === 'fast'
            ? pos.waveFastShort
            : wave === 'standard'
              ? pos.waveStandardShort
              : (translateShippingEta(item.shippingEta, currentLocale) ??
                pos.pendingEta)
        const iconName =
          wave === 'fast' ? 'i-lucide-zap' : 'i-lucide-truck'
        const iconClass =
          wave === 'fast'
            ? 'size-3.5 shrink-0 text-primary'
            : 'size-3.5 shrink-0 text-muted'

        return h(
          'div',
          { class: 'inline-flex items-center gap-1.5 text-xs font-medium text-default' },
          [
            h(UIcon, {
              name: iconName,
              class: iconClass,
              'aria-hidden': 'true'
            }),
            h('span', waveLabel)
          ]
        )
      }
    },
    {
      id: 'status',
      header: () => pos.columns.status,
      meta: {
        class: {
          th: 'w-44',
          td: 'w-44'
        }
      },
      cell: ({ row }) => {
        const isMatched = row.original.status === 'matched'
        return h(UBadge, {
          color: isMatched ? 'success' : 'warning',
          variant: 'subtle',
          size: 'sm',
          icon: isMatched ? 'i-lucide-check-circle-2' : 'i-lucide-clock',
          label: isMatched ? pos.matchedBadge : pos.pendingBadge
        })
      }
    }
  ]
})
</script>

<template>
  <div data-testid="positions-desktop-table">
    <UTable
      :data="items"
      :columns="columns"
      :meta="tableMeta"
      :ui="{
        root: 'overflow-x-auto',
        thead: '[&>tr]:bg-elevated/60 [&>tr]:after:content-none',
        separator: 'hidden',
        th: 'py-3 text-xs font-semibold tracking-wider text-muted uppercase',
        tbody: 'divide-none [&>tr]:last:[&>td]:border-b-0',
        td: 'border-b border-default align-top py-3 whitespace-normal',
        empty: 'py-10 px-6 text-center'
      }"
    >
      <template #empty>
        <div
          class="mx-auto flex max-w-md flex-col items-center gap-3 text-center"
          data-testid="positions-desktop-empty"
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
            class="min-h-11 sm:min-h-9"
            data-testid="positions-desktop-empty-reset"
            @click="emit('resetFilters')"
          >
            {{ messages.positions.resetFilters }}
          </UButton>
        </div>
      </template>
    </UTable>
  </div>
</template>
