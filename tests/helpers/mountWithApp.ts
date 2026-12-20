import { defineComponent, h, type Component } from 'vue'
import { mount, type MountingOptions } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter, type RouteRecordRaw } from 'vue-router'
import ui from '@nuxt/ui/vue-plugin'
import { ru } from '@nuxt/ui/locale'
import UApp from '@nuxt/ui/components/App.vue'

export interface MountWithAppOptions {
  routes?: RouteRecordRaw[]
  initialRoute?: string
  props?: Record<string, unknown>
  stubs?: Record<string, boolean | object>
  wrapInUApp?: boolean
}

export async function mountWithApp(
  component: Component,
  options: MountWithAppOptions = {}
) {
  const pinia = createPinia()
  setActivePinia(pinia)

  const router = createRouter({
    history: createMemoryHistory(),
    routes: options.routes ?? [{ path: '/', component: { template: '<div />' } }]
  })

  await router.push(options.initialRoute ?? '/')
  await router.isReady()

  const wrapInUApp = options.wrapInUApp ?? true

  const Host = defineComponent({
    name: 'TestAppHost',
    setup() {
      return () => {
        const child = h(component, options.props)
        return wrapInUApp ? h(UApp, { locale: ru }, () => child) : child
      }
    }
  })

  const mountOptions: MountingOptions<Record<string, never>> = {
    attachTo: document.body,
    global: {
      plugins: [pinia, router, ui],
      stubs: options.stubs
    }
  }

  const wrapper = mount(Host, mountOptions)

  return { wrapper, pinia, router }
}
