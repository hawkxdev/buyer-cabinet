<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useClipboard } from '@vueuse/core'
import { formatMessage } from '../i18n'
import { useOrderStore } from '../stores/order'
import { useUiStore } from '../stores/ui'

const uiStore = useUiStore()
const orderStore = useOrderStore()
const { locale, messages } = storeToRefs(uiStore)
const { request } = storeToRefs(orderStore)

const toast = useToast()
const { copy } = useClipboard({ legacy: true })

const payerNote = computed(() =>
  locale.value === 'en'
    ? request.value.payer.noteEn ?? request.value.payer.note
    : request.value.payer.note
)

const payerFields = computed(() => [
  { key: 'name', label: messages.value.requisites.fields.name, value: request.value.payer.name, mono: false },
  { key: 'inn', label: messages.value.requisites.fields.inn, value: request.value.payer.inn, mono: true },
  { key: 'kpp', label: messages.value.requisites.fields.kpp, value: request.value.payer.kpp, mono: true },
  { key: 'address', label: messages.value.requisites.fields.address, value: request.value.payer.address, mono: false },
  { key: 'email', label: messages.value.requisites.fields.email, value: request.value.payer.email, mono: true }
])

async function copyField(label: string, value: string): Promise<void> {
  try {
    await copy(value)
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
</script>

<template>
  <div class="space-y-6">
    <div>
      <UButton
        to="/"
        color="neutral"
        variant="ghost"
        size="sm"
        icon="i-lucide-arrow-left"
        class="min-h-11 sm:min-h-9"
        :label="formatMessage(messages.notFound.backToRequest, { number: request.number })"
      />
    </div>

    <section class="rounded-xl border border-default bg-default p-5 sm:p-6">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 class="text-2xl font-semibold tracking-tight text-highlighted">
            {{ messages.requisites.title }}
          </h1>
          <p class="mt-1 text-sm text-muted">
            {{ messages.requisites.subtitle }}
          </p>
        </div>

        <UBadge
          color="neutral"
          variant="subtle"
          size="md"
          icon="i-lucide-info"
          :label="messages.requisites.fictionalBadge"
        />
      </div>

      <dl class="mt-6 divide-y divide-default rounded-lg border border-default">
        <div
          v-for="field in payerFields"
          :key="field.key"
          class="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
        >
          <div class="min-w-0">
            <dt class="text-xs font-medium text-muted">
              {{ field.label }}
            </dt>
            <dd
              class="mt-0.5 text-sm font-medium break-words text-highlighted"
              :class="field.mono ? 'font-mono tabular-nums' : ''"
            >
              {{ field.value }}
            </dd>
          </div>

          <UButton
            color="neutral"
            variant="outline"
            size="xs"
            icon="i-lucide-copy"
            class="min-h-11 shrink-0 sm:min-h-8"
            :label="messages.requisites.copyAction"
            @click="copyField(field.label, field.value)"
          />
        </div>
      </dl>

      <p class="mt-4 text-xs text-muted">
        {{ payerNote }}
      </p>
    </section>
  </div>
</template>
