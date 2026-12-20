import type { Locale, OrderItem, ShippingWave } from './orderTypes'

export interface FormatMoneyOptions {
  showKopecks?: boolean
}

export interface OrderTotalsSummary {
  matchedTotalKopecks: number
  matchedCount: number
  pendingCount: number
  totalCount: number
  isPreliminary: boolean
  fastWaveCount: number
  standardWaveCount: number
}

const NBSP = '\u00A0'

function groupThousands(digits: string, separator: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, separator)
}

/**
 * Formats integer kopecks to a RUB currency string without floating-point drift.
 * Currency symbol is glued with a non-breaking space so it never wraps alone.
 */
export function formatKopecksToRub(
  kopecks: number,
  locale: Locale = 'ru',
  options?: FormatMoneyOptions
): string {
  if (!Number.isFinite(kopecks)) {
    throw new RangeError(`Expected finite integer kopecks, received ${kopecks}`)
  }

  const normalized = Math.trunc(kopecks)
  const sign = normalized < 0 ? '-' : ''
  const abs = Math.abs(normalized)
  const rubles = Math.floor(abs / 100)
  const cents = abs % 100

  const thousandsSeparator = locale === 'ru' ? NBSP : ','
  const decimalSeparator = locale === 'ru' ? ',' : '.'
  const formattedRubles = groupThousands(String(rubles), thousandsSeparator)

  const showKopecks = options?.showKopecks ?? true
  if (!showKopecks && cents === 0) {
    return `${sign}${formattedRubles}${NBSP}₽`
  }

  const formattedCents = String(cents).padStart(2, '0')
  return `${sign}${formattedRubles}${decimalSeparator}${formattedCents}${NBSP}₽`
}

export function formatItemUnitPrice(
  item: OrderItem,
  locale: Locale = 'ru'
): string | null {
  if (item.status === 'pending' || item.unitPriceKopecks === null) {
    return null
  }
  return formatKopecksToRub(item.unitPriceKopecks, locale)
}

export function formatItemLineTotal(
  item: OrderItem,
  locale: Locale = 'ru'
): string | null {
  if (item.status === 'pending' || item.lineTotalKopecks === null) {
    return null
  }
  return formatKopecksToRub(item.lineTotalKopecks, locale)
}

export function classifyShippingWave(shippingEta: string | null): ShippingWave {
  if (!shippingEta) {
    return 'pending'
  }
  if (shippingEta.includes('2-3') || shippingEta.includes('2–3')) {
    return 'fast'
  }
  if (shippingEta.includes('5-7') || shippingEta.includes('5–7')) {
    return 'standard'
  }
  return 'pending'
}

export function calculateOrderTotals(
  items: readonly OrderItem[]
): OrderTotalsSummary {
  let matchedTotalKopecks = 0
  let matchedCount = 0
  let pendingCount = 0
  let fastWaveCount = 0
  let standardWaveCount = 0

  for (const item of items) {
    if (item.status === 'matched') {
      matchedCount += 1
      matchedTotalKopecks += item.lineTotalKopecks ?? 0
      const wave = classifyShippingWave(item.shippingEta)
      if (wave === 'fast') {
        fastWaveCount += 1
      } else if (wave === 'standard') {
        standardWaveCount += 1
      }
    } else {
      pendingCount += 1
    }
  }

  const totalCount = items.length
  return {
    matchedTotalKopecks,
    matchedCount,
    pendingCount,
    totalCount,
    isPreliminary: pendingCount > 0,
    fastWaveCount,
    standardWaveCount
  }
}
