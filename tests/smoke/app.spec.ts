import { describe, expect, it } from 'vitest'
import { routes } from 'vue-router/auto-routes'
import App from '../../src/App.vue'
import { mountWithApp } from '../helpers/mountWithApp'

describe('App smoke test', () => {
  it('mounts cleanly on / and renders the Russian title', async () => {
    const { wrapper } = await mountWithApp(App, {
      routes,
      initialRoute: '/',
      wrapInUApp: false
    })

    expect(wrapper.text()).toContain('Кабинет покупателя')
    wrapper.unmount()
  })
})
