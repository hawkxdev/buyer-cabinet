<script setup lang="ts">
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { formatOrderDateTime } from '../../domain/dateFormat'
import type { OrderComment } from '../../domain/orderTypes'
import { useOrderStore } from '../../stores/order'
import { useUiStore } from '../../stores/ui'

const uiStore = useUiStore()
const orderStore = useOrderStore()
const { locale, messages } = storeToRefs(uiStore)
const { request } = storeToRefs(orderStore)

const toast = useToast()

const draft = ref('')
const submitting = ref(false)
const hasValidationError = ref(false)
const hasAddedStatus = ref(false)

const comments = computed(() => request.value.comments)

const validationError = computed(() =>
  hasValidationError.value ? messages.value.comments.liveEmptyError : ''
)

const liveStatus = computed(() =>
  hasAddedStatus.value ? messages.value.comments.liveAdded : ''
)

function resolveAuthorName(comment: OrderComment): string {
  return locale.value === 'en' ? comment.authorNameEn : comment.authorNameRu
}

function resolveBody(comment: OrderComment): string {
  if (comment.authorRole === 'manager' && locale.value === 'en') {
    return comment.bodyEn ?? comment.body
  }
  return comment.body
}

function handleInputUpdate(): void {
  if (hasValidationError.value && draft.value.trim().length > 0) {
    hasValidationError.value = false
  }
  if (hasAddedStatus.value) {
    hasAddedStatus.value = false
  }
}

async function handleSubmit(): Promise<void> {
  if (submitting.value) {
    return
  }

  const trimmed = draft.value.trim()
  if (trimmed.length === 0) {
    hasValidationError.value = true
    hasAddedStatus.value = false
    return
  }

  hasValidationError.value = false
  submitting.value = true
  try {
    await orderStore.addComment(trimmed)
    draft.value = ''
    hasAddedStatus.value = true
    toast.add({
      title: messages.value.comments.liveAdded,
      icon: 'i-lucide-check',
      color: 'success'
    })
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <section
    id="comments-section"
    aria-labelledby="comments-heading"
    class="overflow-hidden rounded-xl border border-default bg-default"
    data-testid="order-comments-card"
  >
    <div class="flex flex-wrap items-start justify-between gap-3 border-b border-default p-5 sm:p-6">
      <div class="min-w-0 space-y-1">
        <div class="flex flex-wrap items-center gap-2.5">
          <h2
            id="comments-heading"
            class="text-lg font-semibold tracking-tight text-highlighted sm:text-xl"
          >
            {{ messages.comments.title }}
          </h2>
          <UBadge
            color="neutral"
            variant="subtle"
            size="sm"
            class="font-mono tabular-nums"
            :label="String(comments.length)"
            data-testid="comments-count-badge"
          />
        </div>
        <p class="text-xs leading-relaxed text-muted sm:text-sm">
          {{ messages.comments.subtitle }}
        </p>
      </div>
    </div>

    <ul
      v-if="comments.length > 0"
      class="divide-y divide-default"
      data-testid="comments-list"
    >
      <li
        v-for="comment in comments"
        :key="comment.id"
        class="space-y-2 p-5 sm:p-6"
        :data-testid="`comment-item-${comment.id}`"
      >
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-sm font-semibold text-highlighted">
              {{ resolveAuthorName(comment) }}
            </span>
            <UBadge
              :color="comment.authorRole === 'manager' ? 'primary' : 'neutral'"
              variant="subtle"
              size="sm"
              :label="messages.comments.roles[comment.authorRole]"
              :data-testid="`comment-role-${comment.id}`"
            />
          </div>

          <time
            :datetime="comment.createdAt"
            class="text-xs text-muted"
          >
            {{ formatOrderDateTime(comment.createdAt, locale) }}
          </time>
        </div>

        <p
          class="text-sm leading-relaxed break-words whitespace-pre-line text-default"
          :data-testid="`comment-body-${comment.id}`"
        >
          {{ resolveBody(comment) }}
        </p>
      </li>
    </ul>

    <p
      v-else
      class="p-5 text-sm text-muted sm:p-6"
      data-testid="comments-empty"
    >
      {{ messages.comments.emptyState }}
    </p>

    <form
      class="border-t border-default bg-elevated/30 p-5 sm:p-6 print:hidden"
      novalidate
      @submit.prevent="handleSubmit"
    >
      <label
        for="order-comment-input"
        class="mb-2 block text-sm font-medium text-highlighted"
      >
        {{ messages.comments.textareaLabel }}
      </label>

      <UTextarea
        id="order-comment-input"
        v-model="draft"
        :rows="3"
        :placeholder="messages.comments.placeholder"
        :highlight="hasValidationError"
        :color="hasValidationError ? 'error' : 'neutral'"
        :aria-invalid="hasValidationError ? 'true' : undefined"
        :aria-describedby="hasValidationError ? 'comment-validation-error' : undefined"
        class="w-full"
        :ui="{ base: 'text-base sm:text-sm' }"
        data-testid="comment-textarea"
        @update:model-value="handleInputUpdate"
      />

      <p
        v-if="hasValidationError"
        id="comment-validation-error"
        role="alert"
        class="mt-2 text-xs font-medium text-error"
        data-testid="comment-validation-error"
      >
        {{ validationError }}
      </p>

      <div class="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p
          role="status"
          aria-live="polite"
          class="text-xs font-medium text-success"
          data-testid="comment-live-status"
        >
          {{ liveStatus }}
        </p>

        <UButton
          type="submit"
          color="neutral"
          variant="solid"
          icon="i-lucide-send"
          :loading="submitting"
          class="min-h-11 shrink-0 sm:min-h-10"
          :label="messages.comments.submitAction"
          data-testid="comment-submit-btn"
        />
      </div>
    </form>
  </section>
</template>
