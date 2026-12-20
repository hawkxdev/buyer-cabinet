<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useUiStore } from '../stores/ui'
import CabinetHeader from '../components/layout/CabinetHeader.vue'

const uiStore = useUiStore()
const { messages } = storeToRefs(uiStore)
</script>

<template>
  <div class="flex min-h-screen flex-col overflow-x-clip bg-muted text-default">
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-default focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-highlighted focus:ring-2 focus:ring-primary"
    >
      {{ messages.app.skipToContent }}
    </a>

    <CabinetHeader />

    <main
      id="main-content"
      class="mx-auto w-full max-w-6xl min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8"
    >
      <slot />
    </main>

    <footer class="border-t border-default bg-default/60 py-4 print:hidden">
      <div class="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <p class="text-xs text-muted">
          {{ messages.app.footerNote }}
        </p>
      </div>
    </footer>
  </div>
</template>
