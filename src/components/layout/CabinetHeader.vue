<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute } from 'vue-router'
import type { DropdownMenuItem } from '@nuxt/ui'
import { useUiStore, type ThemePreference } from '../../stores/ui'
import type { Locale } from '../../domain/orderTypes'

const route = useRoute()
const uiStore = useUiStore()
const { locale, messages, themePreference } = storeToRefs(uiStore)

const logoSrc = `${import.meta.env.BASE_URL}logo.svg`

const navItems = computed(() => [
  { to: '/', label: messages.value.nav.request, icon: 'i-lucide-file-text' },
  { to: '/documents', label: messages.value.nav.documents, icon: 'i-lucide-folder-open' },
  { to: '/requisites', label: messages.value.nav.billing, icon: 'i-lucide-building-2' }
])

const THEME_ICONS: Record<ThemePreference, string> = {
  light: 'i-lucide-sun',
  dark: 'i-lucide-moon',
  auto: 'i-lucide-monitor'
}

const activeThemeIcon = computed(() => THEME_ICONS[themePreference.value])

const activeThemeLabel = computed(() => {
  const t = messages.value.theme
  if (themePreference.value === 'light') return t.light
  if (themePreference.value === 'dark') return t.dark
  return t.auto
})

const themeMenuItems = computed<DropdownMenuItem[][]>(() => [
  [
    {
      label: messages.value.theme.light,
      icon: THEME_ICONS.light,
      type: 'checkbox',
      checked: themePreference.value === 'light',
      onSelect: () => uiStore.setTheme('light')
    },
    {
      label: messages.value.theme.dark,
      icon: THEME_ICONS.dark,
      type: 'checkbox',
      checked: themePreference.value === 'dark',
      onSelect: () => uiStore.setTheme('dark')
    },
    {
      label: messages.value.theme.auto,
      icon: THEME_ICONS.auto,
      type: 'checkbox',
      checked: themePreference.value === 'auto',
      onSelect: () => uiStore.setTheme('auto')
    }
  ]
])

const locales: readonly Locale[] = ['ru', 'en']

function isRouteActive(to: string): boolean {
  return route.path === to
}
</script>

<template>
  <header
    class="sticky top-0 z-30 border-b border-default bg-default/95 backdrop-blur-xs print:hidden"
  >
    <div class="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
      <div class="flex min-h-14 items-center justify-between gap-2 sm:h-16 sm:gap-4">
        <RouterLink
          to="/"
          class="flex min-w-0 items-center gap-2.5 rounded-lg py-1 pr-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <img
            :src="logoSrc"
            alt=""
            class="size-7 shrink-0 sm:size-8"
          >
          <span class="min-w-0">
            <span class="block truncate text-sm font-semibold tracking-tight text-highlighted sm:text-base">
              {{ messages.app.title }}
            </span>
            <span class="hidden truncate text-xs text-muted lg:block">
              {{ messages.app.brandSubtitle }}
            </span>
          </span>
        </RouterLink>

        <nav
          :aria-label="messages.nav.request"
          class="hidden items-center gap-1 sm:flex"
        >
          <RouterLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            :aria-current="isRouteActive(item.to) ? 'page' : undefined"
            class="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:px-3"
            :class="
              isRouteActive(item.to)
                ? 'bg-primary/10 text-primary'
                : 'text-muted hover:bg-elevated hover:text-highlighted'
            "
          >
            <UIcon
              :name="item.icon"
              class="size-4 shrink-0"
              aria-hidden="true"
            />
            <span>{{ item.label }}</span>
          </RouterLink>
        </nav>

        <div class="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div
            role="group"
            :aria-label="messages.language.label"
            class="inline-flex items-center rounded-lg border border-default bg-elevated p-0.5"
          >
            <button
              v-for="code in locales"
              :key="code"
              type="button"
              :aria-pressed="locale === code"
              class="inline-flex min-h-10 min-w-9 items-center justify-center rounded-md px-2 text-xs font-semibold tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary sm:min-h-8 sm:min-w-8"
              :class="
                locale === code
                  ? 'bg-default text-highlighted shadow-xs ring ring-default'
                  : 'text-muted hover:text-highlighted'
              "
              @click="uiStore.setLocale(code)"
            >
              {{ messages.language[code] }}
            </button>
          </div>

          <UDropdownMenu
            :items="themeMenuItems"
            :content="{ align: 'end', sideOffset: 8 }"
          >
            <UButton
              color="neutral"
              variant="outline"
              size="sm"
              :icon="activeThemeIcon"
              :aria-label="`${messages.theme.label}: ${activeThemeLabel}`"
              class="min-h-11 min-w-11 justify-center px-2.5 sm:min-h-9 sm:min-w-0"
              data-testid="theme-menu-trigger"
            >
              <span class="hidden lg:inline">{{ activeThemeLabel }}</span>
              <UIcon
                name="i-lucide-chevron-down"
                class="hidden size-3.5 text-muted lg:inline-block"
                aria-hidden="true"
              />
            </UButton>
          </UDropdownMenu>
        </div>
      </div>

      <nav
        :aria-label="messages.nav.request"
        class="grid grid-cols-3 gap-1 border-t border-muted py-1.5 sm:hidden"
      >
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          :aria-current="isRouteActive(item.to) ? 'page' : undefined"
          class="flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-1.5 py-2 text-center text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          :class="
            isRouteActive(item.to)
              ? 'bg-primary/10 text-primary'
              : 'text-muted hover:bg-elevated hover:text-highlighted'
          "
        >
          <UIcon
            :name="item.icon"
            class="hidden size-3.5 shrink-0 min-[360px]:inline-block"
            aria-hidden="true"
          />
          <span class="truncate">{{ item.label }}</span>
        </RouterLink>
      </nav>
    </div>
  </header>
</template>
