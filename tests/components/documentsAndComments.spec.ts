import { describe, expect, it, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { routes } from 'vue-router/auto-routes'
import App from '../../src/App.vue'
import { STORAGE_KEY } from '../../src/services/orderRepository'
import { useOrderStore } from '../../src/stores/order'
import { useUiStore } from '../../src/stores/ui'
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

const FORBIDDEN_UI_PHRASES = [
  'демо-прототип',
  'учебные данные',
  'не для реальных платежей',
  'вымышленные',
  'fictional',
  'sample invoice',
  'demo state',
  'учебный документ',
  'демо-сценарий',
  'сбросить демо',
  'training invoice'
]

describe('Documents, requisites, comments, print, 404, and clean copy (Stage 4)', () => {
  it('renders invoice DEMO-853933, working download/open links, and print trigger on /documents', async () => {
    const originalPrint = window.print
    const printSpy = vi.fn()
    Object.defineProperty(window, 'print', {
      value: printSpy,
      configurable: true,
      writable: true
    })

    const { wrapper } = await mountCabinet('/documents')

    try {
      const text = wrapper.text()
      expect(text).toContain('Документы по заявке')
      expect(text).toContain('DEMO-853933')
      expect(text).toContain('131\u00A0786,00\u00A0₽')
      expect(text).toContain('invoice-demo.pdf')
      expect(wrapper.get('[data-testid="docs-processing-badge"]').text()).toContain('Подбор позиций')
      expect(wrapper.get('[data-testid="docs-payment-badge"]').text()).toContain('Не оплачен')
      expect(wrapper.get('[data-testid="docs-invoice-state-badge"]').text()).toContain('Предварительный')
      expect(wrapper.get('[data-testid="docs-invoice-preliminary-note"]').text()).toContain('Тройник DN160/110 45°')

      const downloadBtn = wrapper.get('[data-testid="docs-download-invoice-btn"]')
      expect(downloadBtn.element.tagName).toBe('A')
      expect(downloadBtn.attributes('href')).toContain('documents/invoice-demo.pdf')
      expect(downloadBtn.attributes('download')).toBe('invoice-demo.pdf')

      const openBtn = wrapper.get('[data-testid="docs-open-invoice-btn"]')
      expect(openBtn.element.tagName).toBe('A')
      expect(openBtn.attributes('href')).toContain('documents/invoice-demo.pdf')
      expect(openBtn.attributes('target')).toBe('_blank')
      expect(openBtn.attributes('rel')).toContain('noopener')

      await wrapper.get('[data-testid="docs-print-btn"]').trigger('click')
      expect(printSpy).toHaveBeenCalledTimes(1)
    } finally {
      Object.defineProperty(window, 'print', {
        value: originalPrint,
        configurable: true,
        writable: true
      })
      wrapper.unmount()
    }
  })

  it('handles received_no_invoice cleanly on /documents without broken download link', async () => {
    const { wrapper } = await mountCabinet('/documents')

    const orderStore = useOrderStore()
    await orderStore.selectScenario('received_no_invoice')
    await flushPromises()

    expect(wrapper.find('[data-testid="docs-download-invoice-btn"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="docs-open-invoice-btn"]').exists()).toBe(false)

    const unavailable = wrapper.get('[data-testid="docs-invoice-unavailable"]')
    expect(unavailable.text()).toContain('Счёт пока не сформирован')
    expect(unavailable.text()).toContain('К заявке №853933')

    wrapper.unmount()
  })

  it('renders all 5 payer fields on /requisites and copies individual fields and copy-all', async () => {
    const copiedTexts: string[] = []
    const writeSpy = vi
      .spyOn(navigator.clipboard, 'write')
      .mockImplementation(async (items) => {
        const first = items[0]
        if (first) {
          const blob = await first.getType('text/plain')
          copiedTexts.push(await blob.text())
        }
      })

    const { wrapper } = await mountCabinet('/requisites')

    try {
      const listText = wrapper.get('[data-testid="requisites-list"]').text()
      expect(listText).toContain('ООО Учебный покупатель')
      expect(listText).toContain('0000000000')
      expect(listText).toContain('000000000')
      expect(listText).toContain('Учебный адрес, дом 0')
      expect(listText).toContain('buyer@example.com')

      await wrapper.get('[data-testid="copy-requisite-inn"]').trigger('click')
      await flushPromises()
      expect(writeSpy).toHaveBeenCalledTimes(1)
      expect(copiedTexts[0]).toBe('0000000000')
      expect(wrapper.get('[data-testid="copy-requisite-inn"]').text()).toContain('Скопировано')

      await wrapper.get('[data-testid="copy-requisite-email"]').trigger('click')
      await flushPromises()
      expect(writeSpy).toHaveBeenCalledTimes(2)
      expect(copiedTexts[1]).toBe('buyer@example.com')

      await wrapper.get('[data-testid="copy-all-requisites-btn"]').trigger('click')
      await flushPromises()
      expect(writeSpy).toHaveBeenCalledTimes(3)
      const allPayload = copiedTexts[2] ?? ''
      expect(allPayload).toContain('ООО Учебный покупатель')
      expect(allPayload).toContain('0000000000')
      expect(allPayload).toContain('000000000')
      expect(allPayload).toContain('Учебный адрес, дом 0')
      expect(allPayload).toContain('buyer@example.com')
    } finally {
      writeSpy.mockRestore()
      wrapper.unmount()
    }
  })

  it('renders localized manager comment, rejects empty input, persists buyer comment, and announces live status', async () => {
    const { wrapper } = await mountCabinet('/')

    const commentsCard = wrapper.get('[data-testid="order-comments-card"]')
    expect(commentsCard.text()).toContain('Анна Соколова')
    expect(commentsCard.text()).toContain('Менеджер')
    expect(commentsCard.text()).toContain('Позиции №1–7 готовы к отгрузке')

    // Switch to EN and verify manager comment localization
    const uiStore = useUiStore()
    uiStore.setLocale('en')
    await flushPromises()
    expect(commentsCard.text()).toContain('Anna Sokolova')
    expect(commentsCard.text()).toContain('Manager')
    expect(commentsCard.text()).toContain('Items #1–7 ship in 2–3 business days')

    // Switch back to RU
    uiStore.setLocale('ru')
    await flushPromises()

    // Reject empty/whitespace submission inline without alert
    const textarea = wrapper.get('[data-testid="comment-textarea"]')
    await textarea.setValue('   ')
    await wrapper.get('form').trigger('submit')
    await flushPromises()

    expect(wrapper.get('[data-testid="comment-validation-error"]').text()).toContain(
      'Введите текст комментария перед отправкой'
    )
    expect(wrapper.get('[data-testid="comments-count-badge"]').text()).toBe('1')

    // Submit valid comment
    const buyerMessage = 'Подтвердите, пожалуйста, доставку первой волны в четверг.'
    await textarea.setValue(buyerMessage)
    await wrapper.get('form').trigger('submit')
    await flushPromises()

    expect(wrapper.find('[data-testid="comment-validation-error"]').exists()).toBe(false)
    expect(wrapper.get('[data-testid="comments-count-badge"]').text()).toBe('2')
    expect(commentsCard.text()).toContain(buyerMessage)
    expect(commentsCard.text()).toContain('Покупатель')

    const liveStatus = wrapper.get('[data-testid="comment-live-status"]')
    expect(liveStatus.attributes('role')).toBe('status')
    expect(liveStatus.attributes('aria-live')).toBe('polite')
    expect(liveStatus.text()).toContain('Комментарий добавлен')

    expect((textarea.element as HTMLTextAreaElement).value).toBe('')

    // Verify persisted in localStorage and survives fresh remount
    const rawSaved = localStorage.getItem(STORAGE_KEY)
    expect(rawSaved).not.toBeNull()
    expect(rawSaved).toContain(buyerMessage)
    wrapper.unmount()

    const remounted = await mountCabinet('/')
    expect(remounted.wrapper.get('[data-testid="order-comments-card"]').text()).toContain(
      buyerMessage
    )
    expect(remounted.wrapper.get('[data-testid="comments-count-badge"]').text()).toBe('2')
    remounted.wrapper.unmount()
  })

  it('triggers window.print() from the quiet print summary button in PaymentAndInvoiceCard on /', async () => {
    const originalPrint = window.print
    const printSpy = vi.fn()
    Object.defineProperty(window, 'print', {
      value: printSpy,
      configurable: true,
      writable: true
    })

    const { wrapper } = await mountCabinet('/')

    try {
      await wrapper.get('[data-testid="payment-print-btn"]').trigger('click')
      expect(printSpy).toHaveBeenCalledTimes(1)
    } finally {
      Object.defineProperty(window, 'print', {
        value: originalPrint,
        configurable: true,
        writable: true
      })
      wrapper.unmount()
    }
  })

  it('renders catch-all 404 view for unknown routes with working link back to /', async () => {
    const { wrapper, router } = await mountCabinet('/non-existent-page')

    const notFoundView = wrapper.get('[data-testid="not-found-view"]')
    expect(notFoundView.text()).toContain('404')
    expect(notFoundView.text()).toContain('Страница не найдена')
    expect(wrapper.get('[data-testid="not-found-path"]').text()).toBe('/non-existent-page')

    const backLink = wrapper.get('[data-testid="not-found-back-link"]')
    expect(backLink.text()).toContain('К заявке №853933')
    await backLink.trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.path).toBe('/')
    expect(wrapper.find('[data-testid="positions-ledger-section"]').exists()).toBe(true)

    wrapper.unmount()
  })

  it('contains zero demo/prototype/fictional/training UI footnotes across /, /documents, and /requisites in RU and EN', async () => {
    for (const routePath of ['/', '/documents', '/requisites']) {
      const { wrapper } = await mountCabinet(routePath)
      const uiStore = useUiStore()

      for (const loc of ['ru', 'en'] as const) {
        uiStore.setLocale(loc)
        await flushPromises()

        const renderedLower = wrapper.text().toLowerCase()
        for (const phrase of FORBIDDEN_UI_PHRASES) {
          expect(
            renderedLower,
            `Forbidden phrase "${phrase}" found on ${routePath} (${loc})`
          ).not.toContain(phrase)
        }
      }

      wrapper.unmount()
    }
  })
})
