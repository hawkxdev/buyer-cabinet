<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useClipboard } from '@vueuse/core'
import { formatMessage } from '../i18n'
import { useOrderStore } from '../stores/order'
import { useUiStore } from '../stores/ui'

const uiStore = useUiStore()
const orderStore = useOrderStore()
const { messages } = storeToRefs(uiStore)
const { request } = storeToRefs(orderStore)

const toast = useToast()
const { copy } = useClipboard({ legacy: true })

const copiedKey = ref<string | null>(null)
let resetCopiedTimer: ReturnType<typeof setTimeout> | null = null

const payerFields = computed(() => [
  { key: 'name', label: messages.value.requisites.fields.name, value: request.value.payer.name, mono: false },
  { key: 'inn', label: messages.value.requisites.fields.inn, value: request.value.payer.inn, mono: true },
  { key: 'kpp', label: messages.value.requisites.fields.kpp, value: request.value.payer.kpp, mono: true },
  { key: 'address', label: messages.value.requisites.fields.address, value: request.value.payer.address, mono: false },
  { key: 'email', label: messages.value.requisites.fields.email, value: request.value.payer.email, mono: true }
])

function markCopied(key: string): void {
  copiedKey.value = key
  if (resetCopiedTimer) {
    clearTimeout(resetCopiedTimer)
  }
  resetCopiedTimer = setTimeout(() => {
    copiedKey.value = null
    resetCopiedTimer = null
  }, 2000)
}

onBeforeUnmount(() => {
  if (resetCopiedTimer) {
    clearTimeout(resetCopiedTimer)
  }
})

async function copyField(key: string, label: string, value: string): Promise<void> {
  try {
    await copy(value)
    markCopied(key)
    toast.add({
      title: formatMessage(messages.value.requisites.copiedToast, { label }),
      icon: 'i-lucide-check',
      color: 'success'
    })
  } catch {
    toast.add({
      title: messages.value.requisites.copyFailedToast,
      icon: 'i-lucide-alert-circle',
      color: 'error'
    })
  }
}

async function copyAllFields(): Promise<void> {
  const payload = payerFields.value
    .map((field) => `${field.label}: ${field.value}`)
    .join('\n')

  try {
    await copy(payload)
    markCopied('all')
    toast.add({
      title: messages.value.requisites.copiedAllToast,
      icon: 'i-lucide-check',
      color: 'success'
    })
  } catch {
    toast.add({
      title: messages.value.requisites.copyFailedToast,
      icon: 'i-lucide-alert-circle',
      color: 'error'
    })
  }
}
</script>

<template>
  <div class="space-y-6">
    <div class="print:hidden">
      <UButton
        to="/"
        color="neutral"
        variant="ghost"
        size="sm"
        icon="i-lucide-arrow-left"
        class="min-h-11 sm:min-h-9"
        :label="formatMessage(messages.notFound.backToRequest, { number: request.number })"
        data-testid="requisites-back-link"
      />
    </div>

    <header class="flex flex-wrap items-start justify-between gap-4">
      <div class="min-w-0 space-y-1">
        <h1 class="text-2xl font-semibold tracking-tight text-highlighted sm:text-3xl">
          {{ messages.requisites.title }}
        </h1>
        <p class="text-sm text-muted">
          {{ messages.requisites.subtitle }}
        </p>
      </div>

      <UButton
        color="neutral"
        variant="outline"
        :icon="copiedKey === 'all' ? 'i-lucide-check' : 'i-lucide-copy'"
        class="min-h-11 shrink-0 sm:min-h-9 print:hidden"
        :label="messages.requisites.copyAllAction"
        data-testid="copy-all-requisites-btn"
        @click="copyAllFields"
      />
    </header>

    <dl
      class="divide-y divide-default overflow-hidden rounded-xl border border-default bg-default"
      data-testid="requisites-list"
    >
      <div
        v-for="field in payerFields"
        :key="field.key"
        class="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6"
        :data-testid="`requisite-row-${field.key}`"
      >
        <div class="min-w-0 flex-1">
          <dt class="text-xs font-medium text-muted">
            {{ field.label }}
          </dt>
          <dd
            class="mt-1 text-sm font-medium break-words text-highlighted"
            :class="field.key === 'email' ? 'font-mono' : field.mono ? 'font-mono tabular-nums' : ''"
          >
            {{ field.value }}
          </dd>
        </div>

        <UButton
          color="neutral"
          variant="outline"
          size="xs"
          :icon="copiedKey === field.key ? 'i-lucide-check' : 'i-lucide-copy'"
          class="min-h-11 shrink-0 sm:min-h-9 print:hidden"
          :label="copiedKey === field.key ? messages.requisites.copiedLabel : messages.requisites.copyAction"
          :aria-label="`${messages.requisites.copyAction}: ${field.label}`"
          :data-testid="`copy-requisite-${field.key}`"
          @click="copyField(field.key, field.label, field.value)"
        />
      </div>
    </dl>
  </div>
</template>
