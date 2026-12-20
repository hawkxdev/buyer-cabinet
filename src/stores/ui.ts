import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { useColorMode } from '@vueuse/core'
import { en, ru } from '@nuxt/ui/locale'
import type { Locale } from '../domain/orderTypes'
import { formatMessage, getMessages } from '../i18n'

export type ThemePreference = 'light' | 'dark' | 'auto'

const LOCALE_STORAGE_KEY = 'buyer-cabinet:locale'
const DEFAULT_REQUEST_NUMBER = '853933'

function readInitialLocale(): Locale {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY)
      if (stored === 'en' || stored === 'ru') {
        return stored
      }
    }
  } catch {
    // Ignore storage read errors in restricted browsing contexts.
  }
  return 'ru'
}

function syncDocumentMetadata(locale: Locale, requestNumber = DEFAULT_REQUEST_NUMBER): void {
  if (typeof document === 'undefined') {
    return
  }
  document.documentElement.lang = locale
  document.title = formatMessage(getMessages(locale).app.documentTitle, {
    number: requestNumber
  })
}

function syncColorSchemeStyle(resolvedMode: string): void {
  if (typeof document === 'undefined') {
    return
  }
  const isDark = resolvedMode === 'dark'
  document.documentElement.classList.toggle('dark', isDark)
  document.documentElement.style.colorScheme = isDark ? 'dark' : 'light'
}

export const useUiStore = defineStore('ui', () => {
  const locale = ref<Locale>(readInitialLocale())
  syncDocumentMetadata(locale.value)

  const messages = computed(() => getMessages(locale.value))
  const nuxtUiLocale = computed(() => (locale.value === 'ru' ? ru : en))

  const colorMode = useColorMode<ThemePreference>({
    storageKey: 'vueuse-color-scheme',
    emitAuto: true,
    initialValue: 'auto',
    onChanged(mode, defaultHandler) {
      defaultHandler(mode)
      if (typeof document !== 'undefined') {
        document.documentElement.style.colorScheme = mode === 'dark' ? 'dark' : 'light'
      }
    }
  })

  const themePreference = computed<ThemePreference>(() => {
    const raw = colorMode.store.value
    if (raw === 'light' || raw === 'dark' || raw === 'auto') {
      return raw
    }
    return 'auto'
  })

  const resolvedTheme = computed<'light' | 'dark'>(() =>
    colorMode.state.value === 'dark' ? 'dark' : 'light'
  )

  function setLocale(next: Locale): void {
    locale.value = next
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(LOCALE_STORAGE_KEY, next)
      }
    } catch {
      // Ignore storage write errors in private browsing contexts.
    }
    syncDocumentMetadata(next)
  }

  function setTheme(mode: ThemePreference): void {
    colorMode.value = mode
    const resolved =
      mode === 'auto'
        ? colorMode.system.value
        : mode
    syncColorSchemeStyle(resolved)
  }

  return {
    locale,
    messages,
    nuxtUiLocale,
    colorMode,
    themePreference,
    resolvedTheme,
    setLocale,
    setTheme
  }
})
