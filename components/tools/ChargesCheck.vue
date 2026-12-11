<template>
  <ToolFrame name="Option charges calculator">
    <template #inputs>
      <div class="grid gap-4">
        <IndexFields lots />
        <div class="grid grid-cols-2 gap-4">
          <NumField v-model="buy" label="Buy premium" rupee :min="0.05" :max="50000" />
          <NumField v-model="sell" label="Sell premium" rupee :min="0.05" :max="50000" />
        </div>
        <NumField v-model="brokerage" label="Brokerage on each order" rupee :min="0" :max="500" />
        <RangeField v-model="perDay" label="Trades a day" :min="1" :max="40" :step="1" :shown="`${perDay}`" />
      </div>
    </template>
    <p class="text-2xl font-semibold leading-snug sm:text-3xl" aria-live="polite">{{ verdict }}</p>
    <p class="mt-2 text-soft">At {{ perDay }} {{ perDay === 1 ? 'trade' : 'trades' }} a day, charges alone come to {{ rupees(month) }} a month, win or lose.</p>
    <ToolStats class="mt-7" :items="stats" />
    <dl class="mt-8 border-t border-line">
      <div v-for="l in lines" :key="l.label" class="flex justify-between gap-6 border-b border-line py-2.5"><dt class="text-soft">{{ l.label }}</dt><dd class="font-semibold tabular-nums">₹{{ l.value.toFixed(2) }}</dd></div>
    </dl>
    <p class="mt-4 text-[0.9375rem] text-soft">Rates checked on 11 December 2026. Income tax isn’t included, and your contract note has the last word.</p>
  </ToolFrame>
</template>

<script setup lang="ts">
import IndexFields from '~/components/tools/IndexFields.vue'
import NumField from '~/components/tools/NumField.vue'
import ToolFrame from '~/components/tools/ToolFrame.vue'
import ToolStats from '~/components/tools/ToolStats.vue'
import { charges } from '~/lib/options'
import { rupees, useMarket } from '~/composables/useOption'

const { index, qty } = useMarket()
const buy = ref(100), sell = ref(110), brokerage = ref(20), perDay = ref(5)
const c = computed(() => charges(buy.value, sell.value, qty.value, index.value.exchange, brokerage.value))
const gross = computed(() => (sell.value - buy.value) * qty.value)
const month = computed(() => c.value.total * perDay.value * 21)
const even = computed(() => c.value.total / qty.value)
const verdict = computed(() => `You’re ${rupees(c.value.total)} down before the trade begins. That’s ${even.value.toFixed(2)} points of premium.`)
const stats = computed(() => [
  { label: 'Before charges', value: rupees(gross.value, true), bad: gross.value < 0 },
  { label: 'Charges', value: rupees(-c.value.total), bad: true },
  { label: 'What you keep', value: rupees(gross.value - c.value.total, true), bad: gross.value < c.value.total },
])
const lines = computed(() => [
  { label: 'Brokerage, two orders', value: c.value.broker }, { label: 'Securities transaction tax (STT)', value: c.value.stt },
  { label: `${index.value.exchange} transaction charge`, value: c.value.txn }, { label: 'GST', value: c.value.gst }, { label: 'Stamp duty and SEBI fee', value: c.value.stamp + c.value.sebi },
])
</script>
