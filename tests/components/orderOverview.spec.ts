import { describe, expect, it, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { routes } from 'vue-router/auto-routes'
import App from '../../src/App.vue'
import { mountWithApp } from '../helpers/mountWithApp'

async function mountCabinet(initialRoute = '/') {
  const result = await mountWithApp(App, {
    routes,
    initialRoute,
    wrapInUApp: false
  })
  await flushPromises()
  return result
}

describe('Order overview & cabinet shell (Stage 2)', () => {
  it('loads request #853933 directly on / with payer, preliminary total, and decoupled status badges', async () => {
    const { wrapper } = await mountCabinet('/')

    const text = wrapper.text()
    expect(text).toContain('Заявка №853933')
    expect(text).toContain('ООО Учебный покупатель')
    expect(text).toContain('131\u00A0786,00\u00A0₽')
    expect(text).toContain('9 / 10')

    const processingBadge = wrapper.get('[data-testid="processing-status-badge"]')
    const paymentBadge = wrapper.get('[data-testid="payment-status-badge"]')
    expect(processingBadge.text()).toContain('Подбор позиций')
    expect(paymentBadge.text()).toContain('Не оплачен')

    wrapper.unmount()
  })

  it('marks the active lifecycle step with aria-current="step"', async () => {
    const { wrapper } = await mountCabinet('/')

    const activeSteps = wrapper.findAll('[data-testid="lifecycle-stepper"] li[aria-current="step"]')
    expect(activeSteps).toHaveLength(1)
    expect(activeSteps[0]?.text()).toContain('Подбор')

    wrapper.unmount()
  })

  it('renders a working PDF download link with download="invoice-demo.pdf"', async () => {
    const { wrapper } = await mountCabinet('/')

    const downloadLink = wrapper.get('[data-testid="download-invoice-btn"]')
    expect(downloadLink.element.tagName).toBe('A')
    expect(downloadLink.attributes('href')).toContain('documents/invoice-demo.pdf')
    expect(downloadLink.attributes('download')).toBe('invoice-demo.pdf')

    wrapper.unmount()
  })

  it('switches across all 5 scenarios and updates statuses, totals, and invoice availability', async () => {
    const { wrapper } = await mountCabinet('/')

    // 1. received_no_invoice: 0/10, no 0 ₽, invoice download disabled
    await wrapper.get('[data-testid="scenario-btn-received_no_invoice"]').trigger('click')
    await flushPromises()
    expect(wrapper.get('[data-testid="processing-status-badge"]').text()).toContain('Заявка получена')
    expect(wrapper.get('[data-testid="payment-status-badge"]').text()).toContain('Счёт не выставлен')
    expect(wrapper.get('[data-testid="hero-total-value"]').text()).toBe('—')
    expect(wrapper.text()).not.toContain('0\u00A0₽')
    expect(wrapper.find('[data-testid="download-invoice-btn"]').exists()).toBe(false)
    expect(wrapper.get('[data-testid="download-invoice-disabled"]').attributes('disabled')).toBeDefined()

    // 2. offer_ready_unpaid: 10/10, 137 586,00 ₽, ready to download
    await wrapper.get('[data-testid="scenario-btn-offer_ready_unpaid"]').trigger('click')
    await flushPromises()
    expect(wrapper.get('[data-testid="processing-status-badge"]').text()).toContain('Предложение и счёт готовы')
    expect(wrapper.get('[data-testid="payment-status-badge"]').text()).toContain('Не оплачен')
    expect(wrapper.get('[data-testid="hero-total-value"]').text()).toBe('137\u00A0586,00\u00A0₽')
    expect(wrapper.find('[data-testid="download-invoice-btn"]').exists()).toBe(true)

    // 3. paid_shipping_prep: Оплачен + Отгружается / в пути
    await wrapper.get('[data-testid="scenario-btn-paid_shipping_prep"]').trigger('click')
    await flushPromises()
    expect(wrapper.get('[data-testid="processing-status-badge"]').text()).toContain('Отгружается / в пути')
    expect(wrapper.get('[data-testid="payment-status-badge"]').text()).toContain('Оплачен')

    // 4. completed_paid: Выполнена + Оплачен + final stepper step active
    await wrapper.get('[data-testid="scenario-btn-completed_paid"]').trigger('click')
    await flushPromises()
    expect(wrapper.get('[data-testid="processing-status-badge"]').text()).toContain('Выполнена')
    expect(wrapper.get('[data-testid="payment-status-badge"]').text()).toContain('Оплачен')
    const activeStep = wrapper.get('[data-testid="lifecycle-stepper"] li[aria-current="step"]')
    expect(activeStep.text()).toContain('Выполнена')

    // 5. Switch back to matching_unpaid
    await wrapper.get('[data-testid="scenario-btn-matching_unpaid"]').trigger('click')
    await flushPromises()
    expect(wrapper.get('[data-testid="hero-total-value"]').text()).toBe('131\u00A0786,00\u00A0₽')

    wrapper.unmount()
  })

  it('switches language between RU and EN and updates document.documentElement.lang', async () => {
    const { wrapper } = await mountCabinet('/')

    expect(document.documentElement.lang).toBe('ru')

    const enButton = wrapper
      .findAll('button')
      .find((btn) => btn.text().trim() === 'EN')
    expect(enButton).toBeDefined()
    await enButton!.trigger('click')
    await flushPromises()

    expect(document.documentElement.lang).toBe('en')
    expect(wrapper.text()).toContain('Request #853933')
    expect(wrapper.get('[data-testid="processing-status-badge"]').text()).toContain('Matching items')
    expect(wrapper.get('[data-testid="payment-status-badge"]').text()).toContain('Unpaid')
    expect(wrapper.get('[data-testid="download-invoice-btn"]').text()).toContain('Download invoice (PDF)')

    const ruButton = wrapper
      .findAll('button')
      .find((btn) => btn.text().trim() === 'RU')
    expect(ruButton).toBeDefined()
    await ruButton!.trigger('click')
    await flushPromises()

    expect(document.documentElement.lang).toBe('ru')
    expect(wrapper.text()).toContain('Заявка №853933')

    wrapper.unmount()
  })

  it('updates localStorage vueuse-color-scheme and html .dark class via theme selector', async () => {
    const { wrapper } = await mountCabinet('/')

    await wrapper.get('[data-testid="theme-menu-trigger"]').trigger('click')
    await vi.waitFor(() => {
      const darkItem = Array.from(document.body.querySelectorAll('[role="menuitemcheckbox"]')).find(
        (el) => el.textContent?.includes('Тёмная')
      )
      expect(darkItem).toBeTruthy()
    })

    const darkItem = Array.from(document.body.querySelectorAll('[role="menuitemcheckbox"]')).find(
      (el) => el.textContent?.includes('Тёмная')
    ) as HTMLElement
    darkItem.click()
    await flushPromises()

    expect(localStorage.getItem('vueuse-color-scheme')).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)

    await wrapper.get('[data-testid="theme-menu-trigger"]').trigger('click')
    await vi.waitFor(() => {
      const lightItem = Array.from(document.body.querySelectorAll('[role="menuitemcheckbox"]')).find(
        (el) => el.textContent?.includes('Светлая')
      )
      expect(lightItem).toBeTruthy()
    })

    const lightItem = Array.from(document.body.querySelectorAll('[role="menuitemcheckbox"]')).find(
      (el) => el.textContent?.includes('Светлая')
    ) as HTMLElement
    lightItem.click()
    await flushPromises()

    expect(localStorage.getItem('vueuse-color-scheme')).toBe('light')
    expect(document.documentElement.classList.contains('dark')).toBe(false)

    wrapper.unmount()
  })

  it('opens UModal confirmation on reset without window.confirm and restores matching_unpaid', async () => {
    const originalConfirm = window.confirm
    const confirmSpy = vi.fn(() => true)
    Object.defineProperty(window, 'confirm', {
      value: confirmSpy,
      configurable: true,
      writable: true
    })

    const { wrapper } = await mountCabinet('/')

    try {
      await wrapper.get('[data-testid="scenario-btn-completed_paid"]').trigger('click')
      await flushPromises()
      expect(wrapper.get('[data-testid="processing-status-badge"]').text()).toContain('Выполнена')

      await wrapper.get('[data-testid="reset-view-trigger"]').trigger('click')

      let confirmBtn: HTMLElement | null = null
      await vi.waitFor(() => {
        confirmBtn = document.body.querySelector('[data-testid="reset-confirm-btn"]')
        expect(confirmBtn).not.toBeNull()
      })

      confirmBtn!.click()
      await flushPromises()

      expect(confirmSpy).not.toHaveBeenCalled()
      expect(wrapper.get('[data-testid="processing-status-badge"]').text()).toContain('Подбор позиций')
      expect(wrapper.get('[data-testid="hero-total-value"]').text()).toBe('131\u00A0786,00\u00A0₽')
    } finally {
      Object.defineProperty(window, 'confirm', {
        value: originalConfirm,
        configurable: true,
        writable: true
      })
      wrapper.unmount()
    }
  })
})
