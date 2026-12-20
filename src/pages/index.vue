<script setup lang="ts">
// Stage 1A placeholder view; full buyer request cabinet arrives in Stage 2.
const logoSrc = `${import.meta.env.BASE_URL}logo.svg`
</script>

<template>
  <main class="mx-auto flex min-h-screen max-w-5xl items-center justify-center px-4 py-12">
    <UCard class="w-full max-w-lg">
      <template #header>
        <div class="flex items-center gap-3">
          <img
            :src="logoSrc"
            alt=""
            class="size-8 shrink-0"
          >
          <h1 class="text-xl font-semibold text-highlighted">
            Кабинет покупателя
          </h1>
        </div>
      </template>
      <p class="text-sm text-muted">
        Каркас приложения готов к разработке модулей заявок, позиций и документов.
      </p>
    </UCard>
  </main>
</template>
