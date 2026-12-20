<script setup lang="ts">
import { onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import DefaultLayout from './layouts/default.vue'
import { useOrderStore } from './stores/order'
import { useUiStore } from './stores/ui'

const uiStore = useUiStore()
const orderStore = useOrderStore()
const { nuxtUiLocale } = storeToRefs(uiStore)

onMounted(() => {
  void orderStore.hydrate()
})
</script>

<template>
  <UApp :locale="nuxtUiLocale">
    <DefaultLayout>
      <RouterView />
    </DefaultLayout>
  </UApp>
</template>
