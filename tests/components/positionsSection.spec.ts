import { describe, expect, it } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { routes } from 'vue-router/auto-routes'
import App from '../../src/App.vue'
import { getDefaultSeedOrder } from '../../src/data/datasetAdapter'
import { POSITIONS_FILTER_STORAGE_KEY } from '../../src/utils/positionsFilters'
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

function getDesktopRowIds(wrapper: Awaited<ReturnType<typeof mountCabinet>>['wrapper']): string[] {
  return wrapper
    .findAll('[data-testid^="desktop-row-id-"]')
    .map((el) => el.text().trim())
}

function getDesktopClientNames(wrapper: Awaited<ReturnType<typeof mountCabinet>>['wrapper']): string[] {
  return wrapper
    .findAll('[data-testid^="desktop-item-client-"]')
    .map((el) => el.text().trim())
}

function getMobileRowIds(wrapper: Awaited<ReturnType<typeof mountCabinet>>['wrapper']): string[] {
  return wrapper
    .findAll('[data-testid^="mobile-row-id-"]')
    .map((el) => el.text().trim())
}

function getMobileClientNames(wrapper: Awaited<ReturnType<typeof mountCabinet>>['wrapper']): string[] {
  return wrapper
    .findAll('[data-testid^="mobile-item-client-"]')
    .map((el) => el.text().trim())
}

describe('Order line items ledger & filters (Stage 3)', () => {
  it('renders all 10 items of request #853933 with clientName, supplierName, and DEMO-001..DEMO-009 SKUs', async () => {
    const { wrapper } = await mountCabinet('/')
    const seed = getDefaultSeedOrder()

    const desktopText = wrapper.get('[data-testid="positions-desktop-table"]').text()
    const mobileText = wrapper.get('[data-testid="positions-mobile-cards"]').text()

    expect(getDesktopRowIds(wrapper)).toHaveLength(10)
    expect(getMobileRowIds(wrapper)).toHaveLength(10)

    for (const item of seed.items) {
      expect(desktopText).toContain(item.clientName)
      expect(mobileText).toContain(item.clientName)
      if (item.status === 'matched') {
        expect(desktopText).toContain(item.supplierName!)
        expect(desktopText).toContain(item.supplierSku!)
        expect(mobileText).toContain(item.supplierName!)
        expect(mobileText).toContain(item.supplierSku!)
      }
    }

    wrapper.unmount()
  })

  it('renders pending item #10 calmly without 0 ₽ or 0,00 ₽ on both desktop and mobile', async () => {
    const { wrapper } = await mountCabinet('/')

    const desktopRow10 = wrapper
      .get('[data-testid="positions-desktop-table"]')
      .findAll('tbody tr')
      .find((tr) => tr.text().includes('Тройник DN160/110 45°'))
    expect(desktopRow10).toBeDefined()
    expect(desktopRow10!.text()).toContain('Ожидает подбора')
    expect(desktopRow10!.text()).toContain('Цена уточняется')
    expect(desktopRow10!.text()).not.toContain('0\u00A0₽')
    expect(desktopRow10!.text()).not.toContain('0 ₽')
    expect(desktopRow10!.text()).not.toContain('0,00\u00A0₽')
    expect(desktopRow10!.text()).not.toContain('0,00 ₽')

    const mobileCard10 = wrapper.get('[data-testid="mobile-card-10"]')
    expect(mobileCard10.text()).toContain('Тройник DN160/110 45°')
    expect(mobileCard10.text()).toContain('Ожидает подбора')
    expect(mobileCard10.text()).toContain('Цена уточняется')
    expect(mobileCard10.text()).not.toContain('0\u00A0₽')
    expect(mobileCard10.text()).not.toContain('0 ₽')
    expect(mobileCard10.text()).not.toContain('0,00\u00A0₽')
    expect(mobileCard10.text()).not.toContain('0,00 ₽')

    wrapper.unmount()
  })

  it('renders preliminary summary 131 786,00 ₽ for 9 of 10 items with explicit caveat and invoice download', async () => {
    const { wrapper } = await mountCabinet('/')

    const footer = wrapper.get('[data-testid="order-summary-footer"]')
    expect(footer.text()).toContain('9 из 10 позиций подобраны')
    expect(footer.text()).toContain('1 позиция ожидает подбора')
    expect(footer.text()).toContain('Волна 1: 7 поз.')
    expect(footer.text()).toContain('Волна 2: 2 поз.')
    expect(footer.text()).toContain('Предварительная сумма')
    expect(wrapper.get('[data-testid="summary-footer-total"]').text()).toBe('131\u00A0786,00\u00A0₽')

    const caveat = wrapper.get('[data-testid="summary-preliminary-caveat"]')
    expect(caveat.text()).toContain('предварительной')
    expect(caveat.text()).toContain('№10')

    const downloadBtn = wrapper.get('[data-testid="summary-download-invoice-btn"]')
    expect(downloadBtn.attributes('download')).toBe('invoice-demo.pdf')
    expect(downloadBtn.attributes('href')).toContain('documents/invoice-demo.pdf')

    wrapper.unmount()
  })

  it('filters by SKU, client name, status, and shipping wave, syncs URL & sessionStorage, and resets empty state', async () => {
    const { wrapper, router } = await mountCabinet('/')

    // 1. Search by SKU DEMO-008
    const searchInput = wrapper.get('[data-testid="positions-search-input"]')
    await searchInput.setValue('DEMO-008')
    await flushPromises()

    expect(getDesktopRowIds(wrapper)).toEqual(['#8'])
    expect(wrapper.get('[data-testid="positions-results-count"]').text()).toContain('Показано 1 из 10')
    expect(router.currentRoute.value.query.q).toBe('DEMO-008')
    expect(JSON.parse(sessionStorage.getItem(POSITIONS_FILTER_STORAGE_KEY) ?? '{}')).toEqual({
      q: 'DEMO-008',
      status: 'all',
      wave: 'all'
    })

    // 2. Search by client name "Клапан"
    await searchInput.setValue('Клапан')
    await flushPromises()
    expect(getDesktopRowIds(wrapper)).toEqual(['#9'])

    // Clear search
    await wrapper.get('[data-testid="positions-search-clear"]').trigger('click')
    await flushPromises()
    expect(getDesktopRowIds(wrapper)).toHaveLength(10)

    // 3. Status filter: pending
    await wrapper.get('[data-testid="status-filter-pending"]').trigger('click')
    await flushPromises()
    expect(getDesktopRowIds(wrapper)).toEqual(['#10'])
    expect(router.currentRoute.value.query.status).toBe('pending')

    // 4. Reset to all status, filter shipping wave 5-7 (standard)
    await wrapper.get('[data-testid="status-filter-all"]').trigger('click')
    await wrapper.get('[data-testid="wave-filter-standard"]').trigger('click')
    await flushPromises()
    expect(getDesktopRowIds(wrapper)).toEqual(['#8', '#9'])
    expect(router.currentRoute.value.query.wave).toBe('standard')

    // 5. Combine with unmatched search -> empty state + working Reset filters
    await searchInput.setValue('несуществующая-позиция')
    await flushPromises()
    expect(wrapper.find('[data-testid="positions-desktop-empty"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="positions-mobile-empty"]').exists()).toBe(true)

    await wrapper.get('[data-testid="positions-desktop-empty-reset"]').trigger('click')
    await flushPromises()
    expect(getDesktopRowIds(wrapper)).toHaveLength(10)
    expect(router.currentRoute.value.query).toEqual({})
    expect(sessionStorage.getItem(POSITIONS_FILTER_STORAGE_KEY)).toBeNull()

    wrapper.unmount()
  })

  it('restores filters from sessionStorage and gives URL query precedence over sessionStorage', async () => {
    sessionStorage.setItem(
      POSITIONS_FILTER_STORAGE_KEY,
      JSON.stringify({ q: 'DEMO-008', status: 'all', wave: 'all' })
    )

    // Without URL params, sessionStorage restores filter
    const fromStorage = await mountCabinet('/')
    expect(getDesktopRowIds(fromStorage.wrapper)).toEqual(['#8'])
    expect(fromStorage.router.currentRoute.value.query.q).toBe('DEMO-008')
    fromStorage.wrapper.unmount()

    // With URL query params, URL query overrides sessionStorage
    sessionStorage.setItem(
      POSITIONS_FILTER_STORAGE_KEY,
      JSON.stringify({ q: 'DEMO-008', status: 'all', wave: 'all' })
    )
    const fromUrl = await mountCabinet('/?status=pending')
    expect(getDesktopRowIds(fromUrl.wrapper)).toEqual(['#10'])
    expect(fromUrl.router.currentRoute.value.query.status).toBe('pending')
    expect(fromUrl.router.currentRoute.value.query.q).toBeUndefined()
    fromUrl.wrapper.unmount()
  })

  it('maintains strict desktop/mobile parity across default, pending, standard wave, and search states', async () => {
    const { wrapper } = await mountCabinet('/')

    const assertParity = (expectedIds: string[]) => {
      const desktopIds = getDesktopRowIds(wrapper)
      const mobileIds = getMobileRowIds(wrapper)
      const desktopNames = getDesktopClientNames(wrapper)
      const mobileNames = getMobileClientNames(wrapper)

      expect(desktopIds).toEqual(expectedIds)
      expect(mobileIds).toEqual(expectedIds)
      expect(desktopNames).toEqual(mobileNames)
    }

    // Default state (10 items)
    assertParity(['#1', '#2', '#3', '#4', '#5', '#6', '#7', '#8', '#9', '#10'])

    // Filtered by status = pending
    await wrapper.get('[data-testid="status-filter-pending"]').trigger('click')
    await flushPromises()
    assertParity(['#10'])

    // Filtered by shipping wave = standard
    await wrapper.get('[data-testid="status-filter-all"]').trigger('click')
    await wrapper.get('[data-testid="wave-filter-standard"]').trigger('click')
    await flushPromises()
    assertParity(['#8', '#9'])

    // Filtered by search = DN160 (items #8 and #10)
    await wrapper.get('[data-testid="wave-filter-all"]').trigger('click')
    await wrapper.get('[data-testid="positions-search-input"]').setValue('DN160')
    await flushPromises()
    assertParity(['#8', '#10'])

    wrapper.unmount()
  })

  it('translates headers, filter chips, shipping waves, units, pending copy, and summary total in EN', async () => {
    const { wrapper } = await mountCabinet('/')

    const enButton = wrapper
      .findAll('button')
      .find((btn) => btn.text().trim() === 'EN')
    expect(enButton).toBeDefined()
    await enButton!.trigger('click')
    await flushPromises()

    const ledger = wrapper.get('[data-testid="positions-ledger-section"]')
    const text = ledger.text()

    expect(text).toContain('Request line items')
    expect(text).toContain('Requested item / Supplier match')
    expect(text).toContain('Shipping ETA')
    expect(text).toContain('All (10)')
    expect(text).toContain('Matched (9)')
    expect(text).toContain('Pending (1)')
    expect(text).toContain('All lead times')
    expect(text).toContain('2–3 bus. days (7)')
    expect(text).toContain('5–7 bus. days (2)')
    expect(text).toContain('8 pcs')
    expect(text).toContain('Pending sourcing')
    expect(text).toContain('Price pending')
    expect(wrapper.get('[data-testid="summary-footer-total"]').text()).toBe('131,786.00\u00A0₽')

    wrapper.unmount()
  })
})
