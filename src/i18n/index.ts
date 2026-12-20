import type { Locale } from '../domain/orderTypes'
import { MESSAGES, type MessageSchema } from './messages'

export { MESSAGES, type MessageSchema }

export function getMessages(locale: Locale): MessageSchema {
  return MESSAGES[locale]
}

export function formatMessage(
  template: string,
  params: Record<string, string | number>
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    return key in params ? String(params[key]) : match
  })
}

const SHIPPING_ETA_EN_MAP: Record<string, string> = {
  '2-3 рабочих дня после оплаты': '2–3 business days after payment',
  '5-7 рабочих дней после оплаты': '5–7 business days after payment'
}

export function translateShippingEta(
  eta: string | null,
  locale: Locale
): string | null {
  if (eta === null) {
    return null
  }
  if (locale === 'ru') {
    return eta
  }
  return SHIPPING_ETA_EN_MAP[eta] ?? eta
}

const UNIT_EN_MAP: Record<string, string> = {
  'шт.': 'pcs'
}

export function translateUnit(unit: string, locale: Locale): string {
  if (locale === 'ru') {
    return unit
  }
  return UNIT_EN_MAP[unit] ?? unit
}
