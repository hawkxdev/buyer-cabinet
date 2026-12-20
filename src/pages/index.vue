<script setup lang="ts">
import ScenarioSwitcherBar from '../components/layout/ScenarioSwitcherBar.vue'
import OrderHeroCard from '../components/order/OrderHeroCard.vue'
import OrderLifecycleSection from '../components/order/OrderLifecycleSection.vue'
import PaymentAndInvoiceCard from '../components/order/PaymentAndInvoiceCard.vue'
</script>

<template>
  <div class="space-y-6">
    <ScenarioSwitcherBar />

    <OrderHeroCard />

    <div class="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      <OrderLifecycleSection class="min-w-0 lg:col-span-8" />
      <PaymentAndInvoiceCard class="min-w-0 lg:col-span-4" />
    </div>
  </div>
</template>
