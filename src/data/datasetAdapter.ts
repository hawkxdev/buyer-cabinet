import seedOrderRaw from './seedOrder.json'
import { calculateOrderTotals } from '../domain/money'
import type { OrderRequest } from '../domain/orderTypes'
import { orderRequestSchema } from '../domain/schemas'

function cloneOrderRequest(order: OrderRequest): OrderRequest {
  return structuredClone(order)
}

/**
 * Validates raw dataset input against the OrderRequest Zod schema and
 * enforces kopeck total and matched-item count invariants.
 */
export function parseOrderRequest(raw: unknown): OrderRequest {
  const parsed = orderRequestSchema.parse(raw)
  const totals = calculateOrderTotals(parsed.items)

  if (parsed.totalKopecks !== totals.matchedTotalKopecks) {
    throw new Error(
      `Order total mismatch: expected ${totals.matchedTotalKopecks}, got ${parsed.totalKopecks}`
    )
  }
  if (parsed.processedCount !== totals.matchedCount) {
    throw new Error(
      `Processed count mismatch: expected ${totals.matchedCount}, got ${parsed.processedCount}`
    )
  }
  if (parsed.totalCount !== parsed.items.length) {
    throw new Error(
      `Total count mismatch: expected ${parsed.items.length}, got ${parsed.totalCount}`
    )
  }

  return cloneOrderRequest(parsed)
}

const validatedSeedOrder: OrderRequest = parseOrderRequest(seedOrderRaw)

export function getDefaultSeedOrder(): OrderRequest {
  return cloneOrderRequest(validatedSeedOrder)
}

/**
 * Safely joins Vite BASE_URL with a relative public asset path without double slashes.
 */
export function resolvePublicAssetUrl(
  relativePath: string,
  baseUrl: string = import.meta.env.BASE_URL ?? './'
): string {
  const cleanRelative = relativePath.replace(/^\/+/, '')
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`
  return `${normalizedBase}${cleanRelative}`
}
