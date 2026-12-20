<script setup lang="ts">
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import { SCENARIO_PRESETS } from '../../data/scenarioPresets'
import type { ScenarioId } from '../../domain/orderTypes'
import { useOrderStore } from '../../stores/order'
import { useUiStore } from '../../stores/ui'

const uiStore = useUiStore()
const orderStore = useOrderStore()
const { messages } = storeToRefs(uiStore)
const { scenarioId, loading } = storeToRefs(orderStore)

const resetModalOpen = ref(false)

async function handleSelectScenario(id: ScenarioId): Promise<void> {
  if (id === scenarioId.value && !loading.value) {
    return
  }
  await orderStore.selectScenario(id)
}

async function handleConfirmReset(): Promise<void> {
  await orderStore.resetDemo()
  resetModalOpen.value = false
}
</script>

<template>
  <section
    :aria-label="messages.scenarios.barLabel"
    class="rounded-xl border border-default bg-default p-3.5 sm:px-4 sm:py-3.5 print:hidden"
  >
    <div class="flex flex-col gap-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="min-w-0">
          <p class="text-xs font-semibold tracking-wider text-muted uppercase">
            {{ messages.scenarios.barLabel }}
          </p>
          <p class="mt-0.5 text-xs text-muted">
            {{ messages.scenarios.barHint }}
          </p>
        </div>

        <UButton
          color="neutral"
          variant="ghost"
          size="sm"
          icon="i-lucide-rotate-ccw"
          class="min-h-11 shrink-0 sm:min-h-9"
          data-testid="reset-demo-trigger"
          @click="resetModalOpen = true"
        >
          {{ messages.scenarios.resetButton }}
        </UButton>
      </div>

      <div
        role="group"
        :aria-label="messages.scenarios.barLabel"
        class="flex flex-wrap gap-2"
      >
        <UButton
          v-for="id in SCENARIO_PRESETS"
          :key="id"
          :color="scenarioId === id ? 'primary' : 'neutral'"
          :variant="scenarioId === id ? 'soft' : 'outline'"
          size="sm"
          :aria-pressed="scenarioId === id"
          :disabled="loading"
          class="min-h-11 text-left sm:min-h-9"
          :data-testid="`scenario-btn-${id}`"
          @click="handleSelectScenario(id)"
        >
          <span class="sm:hidden">{{ messages.scenarios.items[id].shortLabel }}</span>
          <span class="hidden sm:inline">{{ messages.scenarios.items[id].label }}</span>
        </UButton>
      </div>
    </div>

    <UModal
      v-model:open="resetModalOpen"
      :title="messages.scenarios.resetModalTitle"
      :description="messages.scenarios.resetModalDescription"
    >
      <template #footer="{ close }">
        <div class="flex w-full flex-wrap justify-end gap-2">
          <UButton
            color="neutral"
            variant="outline"
            class="min-h-11 sm:min-h-9"
            data-testid="reset-cancel-btn"
            @click="close()"
          >
            {{ messages.scenarios.resetCancel }}
          </UButton>
          <UButton
            color="primary"
            variant="solid"
            :loading="loading"
            class="min-h-11 sm:min-h-9"
            data-testid="reset-confirm-btn"
            @click="handleConfirmReset"
          >
            {{ messages.scenarios.resetConfirm }}
          </UButton>
        </div>
      </template>
    </UModal>
  </section>
</template>
