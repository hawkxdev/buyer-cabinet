<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useRoute } from 'vue-router'
import { formatMessage } from '../i18n'
import { useOrderStore } from '../stores/order'
import { useUiStore } from '../stores/ui'

const route = useRoute()
const uiStore = useUiStore()
const orderStore = useOrderStore()
const { messages } = storeToRefs(uiStore)
const { request } = storeToRefs(orderStore)
</script>

<template>
  <section
    aria-labelledby="not-found-heading"
    class="mx-auto max-w-xl rounded-xl border border-default bg-default p-6 sm:p-8"
    data-testid="not-found-view"
  >
    <p class="font-mono text-xs font-semibold tracking-widest text-muted uppercase tabular-nums">
      {{ messages.notFound.code }}
    </p>

    <h1
      id="not-found-heading"
      class="mt-2 text-2xl font-semibold tracking-tight text-highlighted sm:text-3xl"
    >
      {{ messages.notFound.title }}
    </h1>

    <p class="mt-2 text-sm leading-relaxed text-muted">
      {{ messages.notFound.description }}
    </p>

    <div class="mt-4 rounded-lg border border-default bg-elevated/60 px-3.5 py-2.5">
      <p class="text-xs font-medium text-muted">
        {{ messages.notFound.requestedPathLabel }}
      </p>
      <p
        class="mt-0.5 font-mono text-xs break-all text-highlighted"
        data-testid="not-found-path"
      >
        {{ route.fullPath }}
      </p>
    </div>

    <div class="mt-6">
      <UButton
        to="/"
        color="primary"
        variant="solid"
        icon="i-lucide-arrow-left"
        class="min-h-11"
        :label="formatMessage(messages.notFound.backToRequest, { number: request.number })"
        data-testid="not-found-back-link"
      />
    </div>
  </section>
</template>
