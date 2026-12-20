import { describe, expect, it } from 'vitest'
import { getDefaultSeedOrder } from '../../src/data/datasetAdapter'
import {
  formatMessage,
  MESSAGES,
  translateShippingEta,
  translateUnit
} from '../../src/i18n'

function collectLeafEntries(
  obj: unknown,
  prefix = ''
): Array<{ path: string; value: string }> {
  if (typeof obj === 'string') {
    return [{ path: prefix, value: obj }]
  }
  if (typeof obj !== 'object' || obj === null) {
    return []
  }

  const entries: Array<{ path: string; value: string }> = []
  for (const [key, value] of Object.entries(obj)) {
    const nextPath = prefix ? `${prefix}.${key}` : key
    entries.push(...collectLeafEntries(value, nextPath))
  }
  return entries
}

describe('bilingual RU / EN dictionary and helpers', () => {
  it('maintains identical key structure and non-empty strings in RU and EN', () => {
    const ruLeaves = collectLeafEntries(MESSAGES.ru)
    const enLeaves = collectLeafEntries(MESSAGES.en)

    expect(ruLeaves.map((entry) => entry.path)).toEqual(
      enLeaves.map((entry) => entry.path)
    )

    for (const entry of [...ruLeaves, ...enLeaves]) {
      expect(entry.value.trim().length).toBeGreaterThan(0)
    }
  })

  it('translates shipping ETAs and units cleanly', () => {
    expect(translateShippingEta('2-3 рабочих дня после оплаты', 'ru')).toBe(
      '2-3 рабочих дня после оплаты'
    )
    expect(translateShippingEta('2-3 рабочих дня после оплаты', 'en')).toBe(
      '2–3 business days after payment'
    )
    expect(translateShippingEta('5-7 рабочих дней после оплаты', 'en')).toBe(
      '5–7 business days after payment'
    )
    expect(translateShippingEta(null, 'en')).toBeNull()

    expect(translateUnit('шт.', 'ru')).toBe('шт.')
    expect(translateUnit('шт.', 'en')).toBe('pcs')
  })

  it('formats template placeholders and keeps seed note product-focused', () => {
    expect(formatMessage('{matched} из {total}', { matched: 9, total: 10 })).toBe(
      '9 из 10'
    )

    const seed = getDefaultSeedOrder()
    expect(seed.processingNote).not.toContain('продумайте самостоятельно')
  })
})
