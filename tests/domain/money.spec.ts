import { describe, expect, it } from 'vitest'
import {
  getDefaultSeedOrder,
  parseOrderRequest,
  resolvePublicAssetUrl
} from '../../src/data/datasetAdapter'
import {
  calculateOrderTotals,
  classifyShippingWave,
  formatItemLineTotal,
  formatItemUnitPrice,
  formatKopecksToRub
} from '../../src/domain/money'

describe('money and dataset utilities', () => {
  it('formats kopecks to RUB deterministically without floating-point drift', () => {
    expect(formatKopecksToRub(13178600, 'ru')).toBe('131\u00A0786,00\u00A0₽')
    expect(formatKopecksToRub(13178600, 'en')).toBe('131,786.00\u00A0₽')

    expect(formatKopecksToRub(13178600, 'ru', { showKopecks: false })).toBe(
      '131\u00A0786\u00A0₽'
    )
    expect(formatKopecksToRub(13178600, 'en', { showKopecks: false })).toBe(
      '131,786\u00A0₽'
    )

    expect(formatKopecksToRub(1050, 'ru', { showKopecks: false })).toBe(
      '10,50\u00A0₽'
    )
    expect(formatKopecksToRub(0, 'ru')).toBe('0,00\u00A0₽')
  })

  it('returns null for pending item #10 instead of 0 ₽', () => {
    const seed = getDefaultSeedOrder()
    const item10 = seed.items.find((item) => item.id === 10)
    expect(item10).toBeDefined()
    expect(item10?.status).toBe('pending')

    expect(formatItemUnitPrice(item10!, 'ru')).toBeNull()
    expect(formatItemUnitPrice(item10!, 'en')).toBeNull()
    expect(formatItemLineTotal(item10!, 'ru')).toBeNull()
    expect(formatItemLineTotal(item10!, 'en')).toBeNull()

    const item1 = seed.items.find((item) => item.id === 1)
    expect(formatItemUnitPrice(item1!, 'ru')).toBe('2\u00A0038,00\u00A0₽')
    expect(formatItemLineTotal(item1!, 'ru')).toBe('16\u00A0304,00\u00A0₽')
  })

  it('computes exact seed totals and shipping wave counts', () => {
    const seed = getDefaultSeedOrder()
    const totals = calculateOrderTotals(seed.items)

    expect(totals).toEqual({
      matchedTotalKopecks: 13178600,
      matchedCount: 9,
      pendingCount: 1,
      totalCount: 10,
      isPreliminary: true,
      fastWaveCount: 7,
      standardWaveCount: 2
    })

    expect(classifyShippingWave('2-3 рабочих дня после оплаты')).toBe('fast')
    expect(classifyShippingWave('5-7 рабочих дней после оплаты')).toBe(
      'standard'
    )
    expect(classifyShippingWave(null)).toBe('pending')
  })

  it('enforces Zod invariants on line arithmetic and pending item nulls', () => {
    const badTotal = getDefaultSeedOrder()
    badTotal.totalKopecks = 100
    expect(() => parseOrderRequest(badTotal)).toThrow()

    const badLineTotal = getDefaultSeedOrder()
    badLineTotal.items[0]!.lineTotalKopecks = 999
    expect(() => parseOrderRequest(badLineTotal)).toThrow()

    const badPending = getDefaultSeedOrder()
    badPending.items[9]!.unitPriceKopecks = 0 as unknown as null
    expect(() => parseOrderRequest(badPending)).toThrow()
  })

  it('resolves public asset URLs cleanly across relative, root, and subpath bases', () => {
    expect(resolvePublicAssetUrl('documents/invoice-demo.pdf', './')).toBe(
      './documents/invoice-demo.pdf'
    )
    expect(resolvePublicAssetUrl('documents/invoice-demo.pdf', '/')).toBe(
      '/documents/invoice-demo.pdf'
    )
    expect(
      resolvePublicAssetUrl('/documents/invoice-demo.pdf', '/buyer-cabinet/')
    ).toBe('/buyer-cabinet/documents/invoice-demo.pdf')
    expect(
      resolvePublicAssetUrl('documents/invoice-demo.pdf', '/buyer-cabinet')
    ).toBe('/buyer-cabinet/documents/invoice-demo.pdf')
  })
})
