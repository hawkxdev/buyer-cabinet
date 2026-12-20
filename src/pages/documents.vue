<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { formatMessage } from '../i18n'
import { useOrderStore } from '../stores/order'
import { useUiStore } from '../stores/ui'

const uiStore = useUiStore()
const orderStore = useOrderStore()
const { locale, messages } = storeToRefs(uiStore)
const { request, invoiceUrl } = storeToRefs(orderStore)

const invoiceNote = computed(() => {
  if (!request.value.invoice) {
    return null
  }
  if (locale.value === 'en') {
    return request.value.invoice.noteEn ?? request.value.invoice.note
  }
  return request.value.invoice.note
})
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
      <h1 class="text-2xl font-semibold tracking-tight text-highlighted">
        {{ messages.documents.title }}
      </h1>
      <p class="mt-1 text-sm text-muted">
        {{ formatMessage(messages.documents.subtitle, { number: request.number }) }}
      </p>

      <div class="mt-6 rounded-lg border border-default bg-elevated/50 p-4 sm:p-5">
        <template v-if="request.invoice && invoiceUrl">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div class="space-y-1">
              <div class="flex flex-wrap items-center gap-2">
                <h2 class="text-base font-semibold text-highlighted">
                  {{ messages.documents.invoiceCardTitle }}
                </h2>
                <UBadge
                  color="neutral"
                  variant="subtle"
                  size="sm"
                  :label="messages.documents.trainingBadge"
                />
              </div>
              <p class="font-mono text-sm text-highlighted tabular-nums">
                {{ request.invoice.number }} · {{ request.invoice.filename }}
              </p>
              <p
                v-if="invoiceNote"
                class="text-xs text-muted"
              >
                {{ invoiceNote }}
              </p>
            </div>

            <div class="flex flex-wrap gap-2">
              <UButton
                color="primary"
                variant="solid"
                icon="i-lucide-download"
                class="min-h-11 sm:min-h-9"
                :href="invoiceUrl"
                :download="request.invoice.filename"
                external
                :label="messages.documents.downloadAction"
              />
              <UButton
                color="neutral"
                variant="outline"
                icon="i-lucide-external-link"
                class="min-h-11 sm:min-h-9"
                :href="invoiceUrl"
                target="_blank"
                rel="noopener noreferrer"
                external
                :label="messages.documents.openAction"
              />
            </div>
          </div>
        </template>

        <template v-else>
          <p class="text-sm font-medium text-highlighted">
            {{ messages.documents.invoiceUnavailableTitle }}
          </p>
          <p class="mt-1 text-xs text-muted">
            {{ messages.documents.invoiceUnavailableDescription }}
          </p>
        </template>
      </div>
    </section>
  </div>
</template>
