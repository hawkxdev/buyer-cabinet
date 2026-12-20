import type { LocationQuery, LocationQueryValue } from 'vue-router'
import type { ItemStatusFilter, ItemWaveFilter } from '../stores/order'

export const POSITIONS_FILTER_STORAGE_KEY = 'buyer-cabinet:positions-filters:v1'

export interface PositionsFilterState {
  q: string
  status: ItemStatusFilter
  wave: ItemWaveFilter
}

const VALID_STATUS_FILTERS = new Set<ItemStatusFilter>(['all', 'matched', 'pending'])
const VALID_WAVE_FILTERS = new Set<ItemWaveFilter>(['all', 'fast', 'standard'])

export function isValidStatusFilter(value: unknown): value is ItemStatusFilter {
  return typeof value === 'string' && VALID_STATUS_FILTERS.has(value as ItemStatusFilter)
}

export function isValidWaveFilter(value: unknown): value is ItemWaveFilter {
  return typeof value === 'string' && VALID_WAVE_FILTERS.has(value as ItemWaveFilter)
}

function readSingleQueryParam(
  value: LocationQueryValue | LocationQueryValue[] | undefined
): string | undefined {
  if (typeof value === 'string') {
    return value
  }
  if (Array.isArray(value)) {
    const first = value[0]
    return typeof first === 'string' ? first : undefined
  }
  return undefined
}

export function hasFilterQueryParams(query: LocationQuery): boolean {
  return 'q' in query || 'status' in query || 'wave' in query
}

export function parseFiltersFromQuery(query: LocationQuery): PositionsFilterState {
  const rawQ = readSingleQueryParam(query.q)
  const rawStatus = readSingleQueryParam(query.status)
  const rawWave = readSingleQueryParam(query.wave)

  return {
    q: rawQ ?? '',
    status: isValidStatusFilter(rawStatus) ? rawStatus : 'all',
    wave: isValidWaveFilter(rawWave) ? rawWave : 'all'
  }
}

export function readFiltersFromSessionStorage(): PositionsFilterState | null {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) {
      return null
    }
    const raw = window.sessionStorage.getItem(POSITIONS_FILTER_STORAGE_KEY)
    if (!raw) {
      return null
    }
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') {
      return null
    }
    const record = parsed as Record<string, unknown>
    return {
      q: typeof record.q === 'string' ? record.q : '',
      status: isValidStatusFilter(record.status) ? record.status : 'all',
      wave: isValidWaveFilter(record.wave) ? record.wave : 'all'
    }
  } catch {
    return null
  }
}

export function writeFiltersToSessionStorage(state: PositionsFilterState): void {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) {
      return
    }
    if (state.q.trim() === '' && state.status === 'all' && state.wave === 'all') {
      window.sessionStorage.removeItem(POSITIONS_FILTER_STORAGE_KEY)
      return
    }
    window.sessionStorage.setItem(POSITIONS_FILTER_STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore sessionStorage errors in restricted browsing contexts.
  }
}

export function buildNextFilterQuery(
  currentQuery: LocationQuery,
  state: PositionsFilterState
): LocationQuery {
  const nextQuery: LocationQuery = { ...currentQuery }

  if (state.q.trim().length > 0) {
    nextQuery.q = state.q
  } else {
    delete nextQuery.q
  }

  if (state.status !== 'all') {
    nextQuery.status = state.status
  } else {
    delete nextQuery.status
  }

  if (state.wave !== 'all') {
    nextQuery.wave = state.wave
  } else {
    delete nextQuery.wave
  }

  return nextQuery
}

export function filterQueriesEqual(a: LocationQuery, b: LocationQuery): boolean {
  const normA = parseFiltersFromQuery(a)
  const normB = parseFiltersFromQuery(b)
  return (
    normA.q === normB.q &&
    normA.status === normB.status &&
    normA.wave === normB.wave &&
    Boolean('q' in a) === Boolean('q' in b) &&
    Boolean('status' in a) === Boolean('status' in b) &&
    Boolean('wave' in a) === Boolean('wave' in b)
  )
}
