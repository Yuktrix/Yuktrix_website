<template>
  <ToolFrame name="Option buyer check">
    <template #inputs><OptionFields side="buy" /></template>
    <p v-if="!iv" role="status" class="text-xl font-semibold leading-snug">{{ t.badPremium }}</p>
    <template v-else>
      <RangeField v-model="hold" label="How long will you hold it?" :min="5" :max="longest" :step="5" :shown="spell(hold)" />
      <p class="mt-4 text-2xl font-semibold leading-snug sm:text-3xl" aria-live="polite">{{ verdict }}</p>
      <p class="mt-2 text-soft">{{ context }}</p>
      <ToolStats class="mt-7" :items="stats" />
      <div class="-mx-5 mt-8 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        <table class="w-full text-right max-sm:text-[0.9375rem] sm:min-w-[26rem] tabular-nums">
          <caption class="mb-2 text-left font-semibold">Your profit or loss after charges</caption>
          <thead class="text-[0.9375rem] text-soft"><tr><th scope="col" class="py-2 pr-3 text-left font-medium"><span class="max-sm:hidden">If {{ index.name }} goes</span><span class="sm:hidden">Points</span></th><th v-for="(h, i) in holds" :key="h" scope="col" class="py-2 pl-2 font-medium sm:pl-3" :class="!i && holds.length > 3 && 'max-sm:hidden'">{{ spell(h).replace(' minutes', ' min') }}</th></tr></thead>
          <tbody>
            <tr v-for="r in rows" :key="r.size + r.way" class="border-t border-line">
              <th scope="row" class="whitespace-nowrap py-2.5 pr-2 text-left font-medium">{{ r.size }}<span class="max-sm:hidden">{{ r.size && ' points' }}</span>{{ r.way }}</th>
              <td v-for="(v, i) in r.values" :key="i" class="whitespace-nowrap py-2.5 pl-2 font-semibold sm:pl-3" :class="[v >= 0 ? 'text-good' : 'text-loss', !i && holds.length > 3 && 'max-sm:hidden']">{{ rupees(v, true) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </ToolFrame>
</template>

<script setup lang="ts">
import OptionFields from '~/components/tools/OptionFields.vue'
import ToolFrame from '~/components/tools/ToolFrame.vue'
import ToolStats from '~/components/tools/ToolStats.vue'
import { toolCopy as t } from '~/data/tools'
import { buyerResult, charges, evenExit, pointsNeeded, usualMove } from '~/lib/options'
import { points, rupees, spell, useContract } from '~/composables/useOption'

const { m, c, iv, position, index, minutes } = useContract('buy')
const hold = ref(30)
const longest = computed(() => Math.max(10, Math.min(180, Math.floor((minutes.value - 5) / 5) * 5)))
watchEffect(() => { if (hold.value > longest.value) hold.value = longest.value })

const need = computed(() => (iv.value ? pointsNeeded(position.value, iv.value, hold.value) : null))
const usual = computed(() => usualMove(m.value.spot, iv.value ?? 0, hold.value))
const way = computed(() => (c.value.kind === 'CE' ? 'up' : 'down'))
const verdict = computed(() => (need.value === null ? `${index.value.name} would have to move more than 20% before you made a rupee.`
  : `${index.value.name} must go ${way.value} ${points(Math.max(0, need.value))} points in ${spell(hold.value)} before you make a rupee.`))
const context = computed(() => {
  if (need.value === null) return ''
  const base = `At this premium, a usual ${spell(hold.value).replace(/s$/, '').replace(' ', '-')} move is about ${points(usual.value)} points either way.`
  return need.value > usual.value ? `${base} You need more than that, so the clock is against you.` : `${base} It’s just as likely to go the wrong way.`
})
const stats = computed(() => {
  const p = position.value
  return [
    { label: `Lost by waiting ${spell(hold.value)}`, value: rupees(-Math.min(0, buyerResult(p, iv.value!, 0, hold.value))), bad: true },
    { label: 'Premium you must exit above', value: `₹${evenExit(p).toFixed(2)}` },
    { label: 'Most you can lose', value: rupees(p.premium * p.qty + charges(p.premium, 0, p.qty, p.exchange, undefined, 1).total), bad: true },
  ]
})
const holds = computed(() => [5, 15, 30, 60].filter((h) => h < minutes.value))
const rows = computed(() => {
  const raw = usualMove(m.value.spot, iv.value!, 60) / 2, size = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((k) => k * size).reduce((a, b) => (Math.abs(b - raw) < Math.abs(a - raw) ? b : a))
  return [3, 2, 1, 0, -1, -2].map((k) => ({
    size: k ? points(Math.abs(k * step)) : '', way: k ? ((k > 0) === (c.value.kind === 'CE') ? ' up' : ' down') : 'Nowhere',
    values: holds.value.map((h) => buyerResult(position.value, iv.value!, k * step, h)),
  }))
})
</script>
