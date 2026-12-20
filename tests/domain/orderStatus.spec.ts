import { describe, expect, it } from 'vitest'
import { getDefaultSeedOrder, parseOrderRequest } from '../../src/data/datasetAdapter'
import { buildScenarioOrder, SCENARIO_PRESETS } from '../../src/data/scenarioPresets'
import {
  ALLOWED_PAYMENT_TRANSITIONS,
  ALLOWED_PROCESSING_TRANSITIONS,
  canTransitionPayment,
  canTransitionProcessing,
  PROCESSING_STEPPER_ORDER,
  resolveRequestStatusPresentation
} from '../../src/domain/orderStatus'

describe('two-axis status machine and presentation selector', () => {
  it('enforces independent processing and payment transitions', () => {
    expect(canTransitionProcessing('received', 'matching')).toBe(true)
    expect(canTransitionProcessing('matching', 'offer_ready')).toBe(true)
    expect(canTransitionProcessing('completed', 'matching')).toBe(false)
    expect(canTransitionProcessing('cancelled', 'received')).toBe(false)

    expect(canTransitionPayment('not_invoiced', 'unpaid')).toBe(true)
    expect(canTransitionPayment('unpaid', 'partially_paid')).toBe(true)
    expect(canTransitionPayment('unpaid', 'paid')).toBe(true)
    expect(canTransitionPayment('paid', 'unpaid')).toBe(false)

    expect(Object.keys(ALLOWED_PROCESSING_TRANSITIONS)).toHaveLength(7)
    expect(Object.keys(ALLOWED_PAYMENT_TRANSITIONS)).toHaveLength(4)
  })

  it('resolves default seed #853933 presentation accurately in RU and EN', () => {
    const seed = getDefaultSeedOrder()
    const ru = resolveRequestStatusPresentation(seed, 'ru')
    const en = resolveRequestStatusPresentation(seed, 'en')

    expect(ru.processing.status).toBe('matching')
    expect(ru.processing.color).toBe('warning')
    expect(ru.processing.icon).toBe('i-lucide-clock')
    expect(ru.payment.status).toBe('unpaid')
    expect(ru.payment.color).toBe('warning')
    expect(ru.payment.icon).toBe('i-lucide-credit-card')

    expect(ru.stepper).toHaveLength(PROCESSING_STEPPER_ORDER.length)
    expect(ru.activeStepIndex).toBe(1)
    expect(ru.isCancelled).toBe(false)
    expect(ru.stepper[0]?.state).toBe('completed')
    expect(ru.stepper[1]?.state).toBe('current')
    expect(ru.stepper[2]?.state).toBe('upcoming')
    expect(ru.invoiceState).toBe('preliminary')

    expect(ru.actionCallout.title).toContain('9')
    expect(ru.actionCallout.title).toContain('10')
    expect(ru.actionCallout.title).toContain('131\u00A0786,00\u00A0₽')
    expect(ru.actionCallout.body).toContain('DEMO-853933')

    expect(en.actionCallout.title).toContain('9 of 10')
    expect(en.actionCallout.title).toContain('131,786.00\u00A0₽')
    expect(en.actionCallout.body).toContain('DEMO-853933')
  })

  it('validates all 5 scenario presets and their status presentations', () => {
    expect(SCENARIO_PRESETS).toEqual([
      'received_no_invoice',
      'matching_unpaid',
      'offer_ready_unpaid',
      'paid_shipping_prep',
      'completed_paid'
    ])

    for (const scenarioId of SCENARIO_PRESETS) {
      const order = parseOrderRequest(buildScenarioOrder(scenarioId))
      const ru = resolveRequestStatusPresentation(order, 'ru')
      const en = resolveRequestStatusPresentation(order, 'en')

      expect(ru.processing.icon).toMatch(/^i-lucide-/)
      expect(ru.payment.icon).toMatch(/^i-lucide-/)
      expect(en.processing.label.length).toBeGreaterThan(0)
      expect(en.actionCallout.nextStep.length).toBeGreaterThan(0)
    }

    const received = buildScenarioOrder('received_no_invoice')
    expect(received.totalKopecks).toBe(0)
    expect(received.processedCount).toBe(0)
    expect(received.invoice).toBeNull()
    expect(resolveRequestStatusPresentation(received, 'ru').invoiceState).toBe(
      'unavailable'
    )

    const offerReady = buildScenarioOrder('offer_ready_unpaid')
    expect(offerReady.processedCount).toBe(10)
    expect(offerReady.totalKopecks).toBe(13758600)
    expect(
      resolveRequestStatusPresentation(offerReady, 'ru').invoiceState
    ).toBe('ready')

    const completed = buildScenarioOrder('completed_paid')
    expect(completed.totalKopecks).toBe(13758600)
    const completedPres = resolveRequestStatusPresentation(completed, 'ru')
    expect(completedPres.invoiceState).toBe('paid')
    expect(completedPres.activeStepIndex).toBe(5)
    expect(completedPres.stepper.every((s) => s.state !== 'upcoming')).toBe(
      true
    )
  })

  it('handles cancelled orders cleanly in stepper presentation', () => {
    const cancelled = getDefaultSeedOrder()
    cancelled.processingStatus = 'cancelled'

    const pres = resolveRequestStatusPresentation(cancelled, 'ru')
    expect(pres.isCancelled).toBe(true)
    expect(pres.activeStepIndex).toBe(-1)
    expect(pres.stepper.every((s) => s.state === 'upcoming')).toBe(true)
    expect(pres.processing.color).toBe('error')
  })
})
