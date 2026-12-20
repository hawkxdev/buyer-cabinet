<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'
import { formatMessage } from '../../i18n'
import {
  useOrderStore,
  type ItemStatusFilter,
  type ItemWaveFilter
} from '../../stores/order'
import { useUiStore } from '../../stores/ui'
import {
  buildNextFilterQuery,
  filterQueriesEqual,
  hasFilterQueryParams,
  parseFiltersFromQuery,
  readFiltersFromSessionStorage,
  writeFiltersToSessionStorage
} from '../../utils/positionsFilters'

const route = useRoute()
const router = useRouter()
const uiStore = useUiStore()
const orderStore = useOrderStore()
const { messages } = storeToRefs(uiStore)
const { searchQuery, statusFilter, waveFilter, totals, filteredItems } =
  storeToRefs(orderStore)

const toolbarPath = route.path

function applyInitialFilters(): void {
  if (hasFilterQueryParams(route.query)) {
    const parsed = parseFiltersFromQuery(route.query)
    searchQuery.value = parsed.q
    statusFilter.value = parsed.status
    waveFilter.value = parsed.wave
    writeFiltersToSessionStorage(parsed)
    return
  }

  const stored = readFiltersFromSessionStorage()
  if (stored) {
    searchQuery.value = stored.q
    statusFilter.value = stored.status
    waveFilter.value = stored.wave
  }
}

applyInitialFilters()

onMounted(() => {
  const nextQuery = buildNextFilterQuery(route.query, {
    q: searchQuery.value,
    status: statusFilter.value,
    wave: waveFilter.value
  })
  if (!filterQueriesEqual(route.query, nextQuery)) {
    void router.replace({
      path: route.path,
      query: nextQuery,
      hash: route.hash
    })
  }
})

watch(
  [searchQuery, statusFilter, waveFilter],
  ([q, status, wave]) => {
    const state = { q, status, wave }
    writeFiltersToSessionStorage(state)

    if (route.path !== toolbarPath) {
      return
    }

    const nextQuery = buildNextFilterQuery(route.query, state)
    if (!filterQueriesEqual(route.query, nextQuery)) {
      void router.replace({
        path: route.path,
        query: nextQuery,
        hash: route.hash
      })
    }
  },
  { flush: 'sync' }
)

watch(
  () => [route.query.q, route.query.status, route.query.wave],
  () => {
    if (route.path !== toolbarPath) {
      return
    }
    const parsed = parseFiltersFromQuery(route.query)
    if (searchQuery.value !== parsed.q) {
      searchQuery.value = parsed.q
    }
    if (statusFilter.value !== parsed.status) {
      statusFilter.value = parsed.status
    }
    if (waveFilter.value !== parsed.wave) {
      waveFilter.value = parsed.wave
    }
  }
)

const statusOptions = computed<
  Array<{ value: ItemStatusFilter; label: string }>
>(() => [
  {
    value: 'all',
    label: formatMessage(messages.value.positions.filterAll, {
      count: totals.value.totalCount
    })
  },
  {
    value: 'matched',
    label: formatMessage(messages.value.positions.filterMatched, {
      count: totals.value.matchedCount
    })
  },
  {
    value: 'pending',
    label: formatMessage(messages.value.positions.filterPending, {
      count: totals.value.pendingCount
    })
  }
])

const waveOptions = computed<Array<{ value: ItemWaveFilter; label: string }>>(
  () => [
    {
      value: 'all',
      label: messages.value.positions.waveAll
    },
    {
      value: 'fast',
      label: formatMessage(messages.value.positions.waveFast, {
        count: totals.value.fastWaveCount
      })
    },
    {
      value: 'standard',
      label: formatMessage(messages.value.positions.waveStandard, {
        count: totals.value.standardWaveCount
      })
    }
  ]
)

const hasActiveFilters = computed(
  () =>
    searchQuery.value.trim().length > 0 ||
    statusFilter.value !== 'all' ||
    waveFilter.value !== 'all'
)

const resultCountText = computed(() =>
  formatMessage(messages.value.positions.resultsCount, {
    shown: filteredItems.value.length,
    total: totals.value.totalCount
  })
)

function clearSearch(): void {
  searchQuery.value = ''
}
</script>

<template>
  <div
    class="space-y-4 border-b border-default bg-elevated/30 px-5 py-4 sm:px-6"
    data-testid="positions-toolbar"
  >
    <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div class="w-full min-w-0 sm:max-w-lg">
        <UInput
          v-model="searchQuery"
          type="search"
          icon="i-lucide-search"
          size="md"
          :placeholder="messages.positions.searchPlaceholder"
          :aria-label="messages.positions.searchLabel"
          class="w-full"
          :ui="{ base: 'min-h-11 text-base sm:text-sm' }"
          data-testid="positions-search-input"
        >
          <template
            v-if="searchQuery.length > 0"
            #trailing
          >
            <UButton
              color="neutral"
              variant="ghost"
              size="xs"
              icon="i-lucide-x"
              :aria-label="messages.positions.clearSearch"
              class="min-h-9 min-w-9 sm:min-h-7 sm:min-w-7"
              data-testid="positions-search-clear"
              @click="clearSearch"
            />
          </template>
        </UInput>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2 lg:justify-end">
        <p
          role="status"
          aria-live="polite"
          class="text-xs font-medium text-muted"
          data-testid="positions-results-count"
        >
          {{ resultCountText }}
        </p>

        <UButton
          v-if="hasActiveFilters"
          color="neutral"
          variant="ghost"
          size="sm"
          icon="i-lucide-rotate-ccw"
          class="min-h-11 sm:min-h-8"
          data-testid="positions-reset-filters"
          @click="orderStore.resetFilters()"
        >
          {{ messages.positions.resetFilters }}
        </UButton>
      </div>
    </div>

    <div class="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
      <div class="flex flex-wrap items-center gap-2">
        <span class="text-xs font-medium text-muted">
          {{ messages.positions.statusFilterLabel }}:
        </span>
        <div
          role="group"
          :aria-label="messages.positions.statusFilterLabel"
          class="flex flex-wrap gap-1.5"
        >
          <UButton
            v-for="opt in statusOptions"
            :key="opt.value"
            :color="statusFilter === opt.value ? 'primary' : 'neutral'"
            :variant="statusFilter === opt.value ? 'soft' : 'outline'"
            size="sm"
            :aria-pressed="statusFilter === opt.value"
            class="min-h-11 sm:min-h-9"
            :data-testid="`status-filter-${opt.value}`"
            @click="statusFilter = opt.value"
          >
            {{ opt.label }}
          </UButton>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <span class="text-xs font-medium text-muted">
          {{ messages.positions.waveFilterLabel }}:
        </span>
        <div
          role="group"
          :aria-label="messages.positions.waveFilterLabel"
          class="flex flex-wrap gap-1.5"
        >
          <UButton
            v-for="opt in waveOptions"
            :key="opt.value"
            :color="waveFilter === opt.value ? 'primary' : 'neutral'"
            :variant="waveFilter === opt.value ? 'soft' : 'outline'"
            size="sm"
            :aria-pressed="waveFilter === opt.value"
            class="min-h-11 sm:min-h-9"
            :data-testid="`wave-filter-${opt.value}`"
            @click="waveFilter = opt.value"
          >
            {{ opt.label }}
          </UButton>
        </div>
      </div>
    </div>
  </div>
</template>
