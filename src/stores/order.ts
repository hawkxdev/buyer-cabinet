import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { getDefaultSeedOrder, resolvePublicAssetUrl } from '../data/datasetAdapter'
import { calculateOrderTotals, classifyShippingWave } from '../domain/money'
import { resolveRequestStatusPresentation } from '../domain/orderStatus'
import type { OrderRequest, ScenarioId } from '../domain/orderTypes'
import { LocalStorageOrderRepository, type OrderRepository } from '../services/orderRepository'
import { useUiStore } from './ui'

export type ItemStatusFilter = 'all' | 'matched' | 'pending'
export type ItemWaveFilter = 'all' | 'fast' | 'standard'

export const useOrderStore = defineStore('order', () => {
  let repository: OrderRepository = new LocalStorageOrderRepository()

  const scenarioId = ref<ScenarioId>('matching_unpaid')
  const request = ref<OrderRequest>(getDefaultSeedOrder())
  const hydrated = ref(false)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const searchQuery = ref('')
  const statusFilter = ref<ItemStatusFilter>('all')
  const waveFilter = ref<ItemWaveFilter>('all')

  const uiStore = useUiStore()

  const totals = computed(() => calculateOrderTotals(request.value.items))

  const invoiceUrl = computed(() =>
    request.value.invoice ? resolvePublicAssetUrl(request.value.invoice.url) : null
  )

  const statusPresentation = computed(() =>
    resolveRequestStatusPresentation(request.value, uiStore.locale)
  )

  const filteredItems = computed(() => {
    const query = searchQuery.value.trim().toLowerCase()

    return request.value.items.filter((item) => {
      if (statusFilter.value !== 'all' && item.status !== statusFilter.value) {
        return false
      }

      if (waveFilter.value !== 'all') {
        const wave = classifyShippingWave(item.shippingEta)
        if (wave !== waveFilter.value) {
          return false
        }
      }

      if (query.length > 0) {
        const haystack = [
          item.clientName,
          item.supplierName ?? '',
          item.supplierSku ?? ''
        ]
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(query)) {
          return false
        }
      }

      return true
    })
  })

  function setRepository(nextRepo: OrderRepository): void {
    repository = nextRepo
    hydrated.value = false
  }

  async function hydrate(): Promise<void> {
    if (loading.value) {
      return
    }
    loading.value = true
    error.value = null
    try {
      const state = await repository.loadState()
      scenarioId.value = state.scenarioId
      request.value = state.request
      hydrated.value = true
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to load request'
    } finally {
      loading.value = false
    }
  }

  async function selectScenario(id: ScenarioId): Promise<void> {
    loading.value = true
    error.value = null
    try {
      const state = await repository.selectScenario(id)
      scenarioId.value = state.scenarioId
      request.value = state.request
      hydrated.value = true
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to switch scenario'
    } finally {
      loading.value = false
    }
  }

  async function addComment(body: string): Promise<void> {
    loading.value = true
    error.value = null
    try {
      const state = await repository.addComment(body)
      scenarioId.value = state.scenarioId
      request.value = state.request
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to add comment'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function resetView(): Promise<void> {
    loading.value = true
    error.value = null
    try {
      const state = await repository.reset()
      scenarioId.value = state.scenarioId
      request.value = state.request
      resetFilters()
      hydrated.value = true
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to reset request view'
    } finally {
      loading.value = false
    }
  }

  function resetFilters(): void {
    searchQuery.value = ''
    statusFilter.value = 'all'
    waveFilter.value = 'all'
  }

  return {
    scenarioId,
    request,
    hydrated,
    loading,
    error,
    searchQuery,
    statusFilter,
    waveFilter,
    totals,
    invoiceUrl,
    statusPresentation,
    filteredItems,
    setRepository,
    hydrate,
    selectScenario,
    addComment,
    resetView,
    resetFilters
  }
})
