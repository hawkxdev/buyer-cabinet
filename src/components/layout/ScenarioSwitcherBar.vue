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
  await orderStore.resetView()
  resetModalOpen.value = false
}
</script>

<template>
  <section
    :aria-label="messages.scenarios.barLabel"
    class="flex flex-wrap items-center justify-between gap-2 print:hidden"
  >
    <div
      role="group"
      :aria-label="messages.scenarios.barLabel"
      class="inline-flex max-w-full flex-wrap items-center gap-0.5 rounded-lg border border-default bg-elevated/70 p-0.5"
    >
      <UButton
        v-for="id in SCENARIO_PRESETS"
        :key="id"
        color="neutral"
        variant="ghost"
        size="xs"
        :aria-pressed="scenarioId === id"
        :disabled="loading"
        class="min-h-11 px-2.5 text-xs font-medium transition-colors sm:min-h-8"
        :class="
          scenarioId === id
            ? 'bg-default text-highlighted shadow-xs ring ring-default'
            : 'text-muted hover:text-highlighted'
        "
        :data-testid="`scenario-btn-${id}`"
        @click="handleSelectScenario(id)"
      >
        <span class="sm:hidden">{{ messages.scenarios.items[id].shortLabel }}</span>
        <span class="hidden sm:inline">{{ messages.scenarios.items[id].label }}</span>
      </UButton>
    </div>

    <UButton
      color="neutral"
      variant="ghost"
      size="xs"
      icon="i-lucide-rotate-ccw"
      class="min-h-11 shrink-0 text-muted hover:text-highlighted sm:min-h-8"
      data-testid="reset-view-trigger"
      @click="resetModalOpen = true"
    >
      {{ messages.scenarios.resetButton }}
    </UButton>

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
