<template>
  <ToolFrame name="Lot size calculator">
    <template #inputs>
      <div class="grid gap-4">
        <div class="seg flex">
          <button v-for="s in (['buy', 'sell'] as const)" :key="s" type="button" class="flex-1" :aria-pressed="side === s" @click="flip(s)">{{ s === 'buy' ? 'I’m buying' : 'I’m selling' }}</button>
        </div>
        <NumField v-model="capital" label="Your trading capital" rupee :min="1000" :max="1000000000" />
        <RangeField v-model="risk" label="Most you’ll lose on one trade" :min="0.25" :max="5" :step="0.25" :shown="`${risk}%`" />
        <RangeField v-model="day" label="Most you’ll lose in one day" :min="0.5" :max="10" :step="0.5" :shown="`${day}%`" />
        <IndexFields />
        <div class="grid grid-cols-2 gap-4">
          <NumField v-model="entry" label="Entry premium" rupee :min="0.05" :max="50000" />
          <NumField v-model="stop" label="Stop-loss premium" rupee :min="0.05" :max="50000" />
        </div>
      </div>
    </template>
    <p v-if="wrong" role="status" class="text-xl font-semibold leading-snug">{{ side === 'buy' ? 'When you buy, the stop goes below your entry.' : 'When you sell, the stop goes above your entry.' }}</p>
    <template v-else>
      <p class="text-2xl font-semibold leading-snug sm:text-3xl" aria-live="polite">{{ verdict }}</p>
      <p class="mt-2 text-soft">{{ context }}</p>
      <ToolStats class="mt-7" :items="stats" />
      <div class="mt-8">
        <p class="mb-3 font-semibold">What a losing trade costs at each size</p>
        <ul class="grid gap-2.5">
          <li v-for="s in sizes" :key="s.lots" class="grid grid-cols-[4rem_1fr_auto] items-center gap-3 tabular-nums">
            <span>{{ lots(s.lots) }}</span>
            <span class="h-3 overflow-hidden rounded-full bg-raised"><span class="block h-full rounded-full transition-[width] duration-300" :class="s.over ? 'bg-loss' : 'bg-good'" :style="{ width: `${s.width}%` }" /></span>
            <span class="min-w-[5.5rem] text-right font-semibold" :class="s.over ? 'text-loss' : 'text-good'">{{ rupees(-s.loss) }}</span>
          </li>
        </ul>
        <p class="mt-2 text-[0.9375rem] text-soft">Orange breaks your own rule.</p>
      </div>
      <div class="mt-8">
        <p class="mb-3 font-semibold">{{ after }}</p>
        <div class="flex flex-wrap gap-2" aria-hidden="true"><span v-for="k in Math.min(tries, 20)" :key="k" class="h-9 w-9 rounded-lg bg-loss" /></div>
      </div>
    </template>
  </ToolFrame>
</template>

<script setup lang="ts">
import IndexFields from '~/components/tools/IndexFields.vue'
import NumField from '~/components/tools/NumField.vue'
import ToolFrame from '~/components/tools/ToolFrame.vue'
import ToolStats from '~/components/tools/ToolStats.vue'
import { lotsFor, type Side } from '~/lib/options'
import { rupees, useMarket } from '~/composables/useOption'

const { m } = useMarket()
const side = ref<Side>('buy'), capital = ref(300000), risk = ref(1), day = ref(2), entry = ref(100), stop = ref(80)
const flip = (s: Side) => { if (side.value !== s) { side.value = s; const gap = Math.abs(entry.value - stop.value); stop.value = Math.max(0.05, entry.value + (s === 'buy' ? -gap : gap)) } }
const wrong = computed(() => (side.value === 'buy' ? stop.value >= entry.value : stop.value <= entry.value))
const r = computed(() => lotsFor(capital.value, risk.value, entry.value, stop.value, m.value.lot))
const loss = computed(() => r.value.perLot * Math.max(1, r.value.lots))
const tries = computed(() => Math.max(0, Math.floor((capital.value * day.value) / 100 / loss.value)))
const lots = (n: number) => `${n} ${n === 1 ? 'lot' : 'lots'}`
const verdict = computed(() => (r.value.lots ? `Trade ${lots(r.value.lots)} at most.` : 'This trade is too big for your rule, even at one lot.'))
const context = computed(() => (r.value.lots
  ? `If your stop is hit, you lose ${rupees(loss.value)}, charges included. Your own limit is ${rupees(r.value.budget)}.`
  : `One lot would lose ${rupees(r.value.perLot)} at your stop, and your limit is ${rupees(r.value.budget)}. Skipping is allowed. So is a smaller lot elsewhere.`))
const stats = computed(() => [
  { label: 'Lost if the stop is hit', value: rupees(-loss.value), bad: true },
  { label: 'Share of your capital', value: `${((loss.value / capital.value) * 100).toFixed(1)}%`, bad: loss.value > r.value.budget },
  side.value === 'buy'
    ? { label: 'Premium to pay', value: rupees(entry.value * m.value.lot * Math.max(1, r.value.lots)), bad: entry.value * m.value.lot * Math.max(1, r.value.lots) > capital.value }
    : { label: 'Premium you receive', value: rupees(entry.value * m.value.lot * Math.max(1, r.value.lots)) },
])
const sizes = computed(() => {
  const from = Math.max(1, r.value.lots - 1), list = [0, 1, 2, 3].map((k) => from + k), most = list[3]! * r.value.perLot
  return list.map((n) => ({ lots: n, loss: n * r.value.perLot, over: n > r.value.lots, width: Math.round((n * r.value.perLot / most) * 100) }))
})
const after = computed(() => (tries.value > 1 ? `You can be wrong ${tries.value} times today. Then you stop.` : tries.value === 1 ? 'One losing trade, and you’re done for the day.' : 'One losing trade would already break your daily limit.'))
</script>
