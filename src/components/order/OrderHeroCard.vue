<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useClipboard } from '@vueuse/core'
import { formatOrderDateTime } from '../../domain/dateFormat'
import { formatKopecksToRub } from '../../domain/money'
import { formatMessage } from '../../i18n'
import { useOrderStore } from '../../stores/order'
import { useUiStore } from '../../stores/ui'

const uiStore = useUiStore()
const orderStore = useOrderStore()
const { locale, messages } = storeToRefs(uiStore)
const { request, totals, statusPresentation } = storeToRefs(orderStore)

const toast = useToast()
const { copy, copied } = useClipboard({ legacy: true })

async function copyRequestNumber(): Promise<void> {
  try {
    await copy(request.value.number)
    toast.add({
      title: formatMessage(messages.value.hero.copiedNumberToast, {
        number: request.value.number
      }),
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

const totalDisplayValue = computed(() => {
  if (totals.value.matchedCount === 0) {
    return '—'
  }
  return formatKopecksToRub(totals.value.matchedTotalKopecks, locale.value)
})

const totalDisplayLabel = computed(() => {
  if (totals.value.isPreliminary || totals.value.matchedCount === 0) {
    return messages.value.paymentCard.preliminaryTotalLabel
  }
  return messages.value.paymentCard.finalTotalLabel
})

const totalDisplaySubtext = computed(() => {
  if (totals.value.matchedCount === 0) {
    return messages.value.hero.pendingPricingTag
  }
  if (totals.value.isPreliminary) {
    return formatMessage(messages.value.hero.preliminaryTagTemplate, {
      matched: totals.value.matchedCount,
      total: totals.value.totalCount
    })
  }
  return formatMessage(messages.value.hero.finalTagTemplate, {
    matched: totals.value.matchedCount,
    total: totals.value.totalCount
  })
})

const matchedSubtext = computed(() => {
  if (totals.value.matchedCount === 0) {
    return messages.value.hero.initialSourcingSubtext
  }
  if (totals.value.pendingCount > 0) {
    return formatMessage(messages.value.hero.pendingItemsSubtext, {
      pending: totals.value.pendingCount
    })
  }
  return messages.value.hero.allMatchedSubtext
})

const shippingSummary = computed(() => {
  const { fastWaveCount, standardWaveCount } = totals.value
  if (fastWaveCount > 0 && standardWaveCount > 0) {
    return {
      value: messages.value.hero.shippingTwoWavesValue,
      subtext: formatMessage(messages.value.hero.shippingTwoWavesSubtext, {
        fast: fastWaveCount,
        standard: standardWaveCount
      })
    }
  }
  if (fastWaveCount > 0) {
    return {
      value: messages.value.hero.shippingFastOnlyValue,
      subtext: formatMessage(messages.value.hero.matchedProgressTemplate, {
        matched: fastWaveCount,
        total: totals.value.totalCount
      })
    }
  }
  if (standardWaveCount > 0) {
    return {
      value: messages.value.hero.shippingStandardOnlyValue,
      subtext: formatMessage(messages.value.hero.matchedProgressTemplate, {
        matched: standardWaveCount,
        total: totals.value.totalCount
      })
    }
  }
  return {
    value: messages.value.hero.shippingPendingValue,
    subtext: messages.value.hero.shippingPendingSubtext
  }
})
const calloutIconClass = computed(() => {
  switch (statusPresentation.value.actionCallout.tone) {
    case 'warning':
      return 'text-warning'
    case 'success':
      return 'text-success'
    case 'info':
      return 'text-info'
    default:
      return 'text-muted'
  }
})
</script>

<template>
  <section
    aria-labelledby="request-hero-heading"
    class="overflow-hidden rounded-xl border border-default bg-default"
  >
    <div class="space-y-5 p-5 sm:p-6">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-xs font-semibold tracking-wider text-muted uppercase">
            {{ messages.hero.requestBadge }}
          </span>
          <span class="inline-flex shrink-0 items-center gap-1">
            <span class="rounded-md border border-default bg-elevated px-2 py-0.5 font-mono text-xs font-medium text-highlighted tabular-nums">
              #{{ request.number }}
            </span>
            <UButton
              color="neutral"
              variant="ghost"
              size="xs"
              :icon="copied ? 'i-lucide-check' : 'i-lucide-copy'"
              :aria-label="messages.hero.copyNumberAction"
              class="min-h-11 min-w-11 sm:min-h-8 sm:min-w-8 print:hidden"
              @click="copyRequestNumber"
            />
          </span>
        </div>

        <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
          <span>
            {{ messages.hero.createdAt }}:
            <time
              :datetime="request.createdAt"
              class="font-medium text-default"
            >
              {{ formatOrderDateTime(request.createdAt, locale) }}
            </time>
          </span>
          <span>
            {{ messages.hero.updatedAt }}:
            <time
              :datetime="request.updatedAt"
              class="font-medium text-default"
            >
              {{ formatOrderDateTime(request.updatedAt, locale) }}
            </time>
          </span>
        </div>
      </div>

      <div class="space-y-2">
        <h1
          id="request-hero-heading"
          class="text-2xl font-semibold tracking-tight text-highlighted sm:text-3xl"
        >
          {{ messages.hero.requestTitlePrefix }}<span class="font-mono tabular-nums">{{ request.number }}</span>
        </h1>

        <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
          <span class="font-medium text-default">{{ request.payer.name }}</span>
          <span aria-hidden="true">·</span>
          <span class="font-mono text-xs tabular-nums">
            {{ messages.hero.innPrefix }} {{ request.payer.inn }}
          </span>
          <RouterLink
            to="/requisites"
            class="inline-flex min-h-11 items-center text-xs font-medium text-primary underline-offset-4 hover:underline sm:min-h-0 print:hidden"
          >
            {{ messages.hero.openRequisites }}
          </RouterLink>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div
          class="rounded-lg border border-default bg-elevated/60 p-3.5"
          data-testid="processing-status-panel"
        >
          <p class="text-xs font-semibold tracking-wider text-muted uppercase">
            {{ messages.statuses.processingAxisLabel }}
          </p>
          <div class="mt-2 flex flex-wrap items-center gap-2">
            <UBadge
              :color="statusPresentation.processing.color"
              variant="subtle"
              size="lg"
              :icon="statusPresentation.processing.icon"
              :label="statusPresentation.processing.label"
              data-testid="processing-status-badge"
            />
          </div>
          <p class="mt-2 text-xs leading-relaxed text-muted">
            {{ statusPresentation.processing.description }}
          </p>
        </div>

        <div
          class="rounded-lg border border-default bg-elevated/60 p-3.5"
          data-testid="payment-status-panel"
        >
          <p class="text-xs font-semibold tracking-wider text-muted uppercase">
            {{ messages.statuses.paymentAxisLabel }}
          </p>
          <div class="mt-2 flex flex-wrap items-center gap-2">
            <UBadge
              :color="statusPresentation.payment.color"
              variant="subtle"
              size="lg"
              :icon="statusPresentation.payment.icon"
              :label="statusPresentation.payment.label"
              data-testid="payment-status-badge"
            />
          </div>
          <p class="mt-2 text-xs leading-relaxed text-muted">
            {{ statusPresentation.payment.description }}
          </p>
        </div>
      </div>

      <UAlert
        :color="statusPresentation.actionCallout.tone"
        variant="subtle"
        :icon="statusPresentation.actionCallout.icon"
        :title="statusPresentation.actionCallout.title"
        :ui="{ title: 'text-highlighted font-semibold', description: 'text-default', icon: calloutIconClass }"
        data-testid="action-callout"
      >
        <template #description>
          <div class="space-y-1.5 text-sm">
            <p>{{ statusPresentation.actionCallout.body }}</p>
            <p class="text-xs font-medium text-highlighted">
              <span class="uppercase opacity-75">{{ messages.statuses.nextStepLabel }}:</span>
              {{ statusPresentation.actionCallout.nextStep }}
            </p>
          </div>
        </template>
      </UAlert>
    </div>

    <dl class="grid grid-cols-1 divide-y divide-default border-t border-default bg-elevated/30 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      <div class="px-5 py-4 sm:px-6">
        <dt class="text-xs font-medium text-muted">
          {{ totalDisplayLabel }}
        </dt>
        <dd
          class="mt-1 font-mono text-xl font-semibold text-highlighted tabular-nums"
          data-testid="hero-total-value"
        >
          {{ totalDisplayValue }}
        </dd>
        <dd class="mt-0.5 text-xs text-muted">
          {{ totalDisplaySubtext }}
        </dd>
      </div>

      <div class="px-5 py-4 sm:px-6">
        <dt class="text-xs font-medium text-muted">
          {{ messages.hero.matchedProgressLabel }}
        </dt>
        <dd
          class="mt-1 font-mono text-xl font-semibold text-highlighted tabular-nums"
          data-testid="hero-matched-value"
        >
          {{ totals.matchedCount }} / {{ totals.totalCount }}
        </dd>
        <dd class="mt-0.5 text-xs text-muted">
          {{ matchedSubtext }}
        </dd>
      </div>

      <div class="px-5 py-4 sm:px-6">
        <dt class="text-xs font-medium text-muted">
          {{ messages.positions.waveFilterLabel }}
        </dt>
        <dd
          class="mt-1 text-base font-semibold text-highlighted"
          data-testid="hero-shipping-value"
        >
          {{ shippingSummary.value }}
        </dd>
        <dd class="mt-0.5 text-xs text-muted">
          {{ shippingSummary.subtext }}
        </dd>
      </div>
    </dl>
  </section>
</template>
