<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import type { TimelineItem } from '@nuxt/ui'
import { formatOrderDateTime } from '../../domain/dateFormat'
import type { StatusEvent } from '../../domain/orderTypes'
import { useOrderStore } from '../../stores/order'
import { useUiStore } from '../../stores/ui'

const uiStore = useUiStore()
const orderStore = useOrderStore()
const { locale, messages } = storeToRefs(uiStore)
const { request, statusPresentation } = storeToRefs(orderStore)

const STAGE_ICONS: Record<StatusEvent['stage'], string> = {
  received: 'i-lucide-inbox',
  matching: 'i-lucide-search-check',
  offer_ready: 'i-lucide-file-check-2',
  confirmed: 'i-lucide-circle-check',
  shipping: 'i-lucide-truck',
  completed: 'i-lucide-package-check',
  cancelled: 'i-lucide-x-circle',
  invoice: 'i-lucide-file-text',
  payment: 'i-lucide-badge-check'
}

const timelineItems = computed<TimelineItem[]>(() =>
  request.value.timeline.map((event) => ({
    date: formatOrderDateTime(event.timestamp, locale.value),
    title: locale.value === 'en' ? event.titleEn : event.titleRu,
    description: locale.value === 'en' ? event.detailEn : event.detailRu,
    icon: STAGE_ICONS[event.stage] ?? 'i-lucide-circle-dot'
  }))
)
</script>

<template>
  <section
    aria-labelledby="lifecycle-heading"
    class="rounded-xl border border-default bg-default p-5 sm:p-6"
  >
    <div>
      <h2
        id="lifecycle-heading"
        class="text-base font-semibold tracking-tight text-highlighted sm:text-lg"
      >
        {{ messages.statuses.stepperTitle }}
      </h2>

      <UAlert
        v-if="statusPresentation.isCancelled"
        color="error"
        variant="subtle"
        icon="i-lucide-x-circle"
        :title="messages.statuses.cancelledNotice"
        class="mt-4"
      />

      <ol
        class="mt-5 grid grid-cols-1 gap-3.5 md:grid-cols-6 md:gap-2"
        data-testid="lifecycle-stepper"
      >
        <li
          v-for="(step, idx) in statusPresentation.stepper"
          :key="step.status"
          :aria-current="step.state === 'current' ? 'step' : undefined"
          class="flex items-start gap-3 md:flex-col md:gap-2.5"
        >
          <div class="flex shrink-0 items-center md:w-full">
            <span
              class="flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors"
              :class="
                step.state === 'completed'
                  ? 'bg-primary text-inverted'
                  : step.state === 'current'
                    ? 'border-2 border-primary bg-primary/10 text-primary'
                    : 'border border-default bg-elevated text-muted'
              "
            >
              <UIcon
                v-if="step.state === 'completed'"
                name="i-lucide-check"
                class="size-4"
                aria-hidden="true"
              />
              <span
                v-else
                class="font-mono tabular-nums"
              >
                {{ step.index + 1 }}
              </span>
            </span>

            <span
              v-if="idx < statusPresentation.stepper.length - 1"
              aria-hidden="true"
              class="ml-2 hidden h-0.5 flex-1 rounded-full md:block"
              :class="step.state === 'completed' ? 'bg-primary' : 'bg-accented'"
            />
          </div>

          <div class="min-w-0">
            <p
              class="text-sm leading-snug font-medium md:text-xs"
              :class="
                step.state === 'current'
                  ? 'font-semibold text-primary'
                  : step.state === 'completed'
                    ? 'text-highlighted'
                    : 'text-muted'
              "
            >
              {{ step.label }}
            </p>
            <p class="mt-0.5 text-xs leading-snug text-muted">
              {{ step.hint }}
            </p>
          </div>
        </li>
      </ol>
    </div>

    <div class="mt-6 border-t border-default pt-6">
      <h3 class="text-sm font-semibold tracking-tight text-highlighted sm:text-base">
        {{ messages.statuses.timelineTitle }}
      </h3>

      <p
        v-if="timelineItems.length === 0"
        class="mt-3 text-sm text-muted"
      >
        {{ messages.statuses.timelineEmpty }}
      </p>

      <UTimeline
        v-else
        :items="timelineItems"
        :model-value="timelineItems.length - 1"
        size="sm"
        color="primary"
        class="mt-4"
        data-testid="lifecycle-timeline"
      />
    </div>
  </section>
</template>
