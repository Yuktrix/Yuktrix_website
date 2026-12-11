<template>
  <ToolFrame name="Option seller check">
    <template #inputs>
      <OptionFields side="sell" />
      <div class="mt-5 border-t border-line pt-5">
        <label class="flex min-h-[2.75rem] cursor-pointer items-center gap-3 font-medium"><input v-model="capped" type="checkbox" class="h-5 w-5 accent-iris"> Buy a further option as a safety net</label>
        <div v-if="capped" class="mt-3 grid grid-cols-2 gap-4">
          <NumField v-model="cap.strike" label="Its strike" :min="1" :max="500000" />
          <NumField v-model="cap.premium" label="Its premium" rupee :min="0.05" :max="50000" />
        </div>
        <p v-if="capped && wrong" class="mt-2 font-medium text-bad">{{ c.kind === 'CE' ? 'For a call, the safety net goes above the strike you sold.' : 'For a put, the safety net goes below the strike you sold.' }}</p>
      </div>
    </template>
    <p v-if="!iv" role="status" class="text-xl font-semibold leading-snug">{{ t.badPremium }}</p>
    <template v-else>
      <p class="text-2xl font-semibold leading-snug sm:text-3xl" aria-live="polite">{{ verdict }}</p>
      <p class="mt-2 text-soft">{{ context }}</p>
      <ToolStats class="mt-7" :items="stats" />
      <p class="mb-3 mt-8 font-semibold">If {{ index.name }} suddenly jumps against you</p>
      <ul class="grid gap-3">
        <li v-for="r in rows" :key="r.pct" class="grid grid-cols-[4.5rem_1fr_auto] items-center gap-3 tabular-nums">
          <span><span class="block font-medium leading-tight">{{ r.pct }}%</span><span class="text-[0.9375rem] text-soft">{{ points(r.points) }} pts</span></span>
          <span class="h-3 overflow-hidden rounded-full bg-raised"><span class="block h-full rounded-full" :class="r.net < 0 ? 'bg-loss' : 'bg-good'" :style="{ width: `${r.width}%` }" /></span>
          <span class="min-w-[6rem] text-right font-semibold" :class="r.net < 0 ? 'text-loss' : 'text-good'">{{ rupees(r.net, true) }}</span>
        </li>
      </ul>
      <p class="mt-4 text-[0.9375rem] text-soft">Assumes volatility rises by a fifth in the jump. Real ones can be worse, and your stop may not fill where you set it.</p>
    </template>
  </ToolFrame>
</template>

<script setup lang="ts">
import NumField from '~/components/tools/NumField.vue'
import OptionFields from '~/components/tools/OptionFields.vue'
import ToolFrame from '~/components/tools/ToolFrame.vue'
import ToolStats from '~/components/tools/ToolStats.vue'
import { toolCopy as t } from '~/data/tools'
import { price, sellerBest, sellerShock, touchChance } from '~/lib/options'
import { points, rupees, useContract } from '~/composables/useOption'

const { m, c, iv, position, index, minutes } = useContract('sell')
const capped = ref(false), cap = reactive({ strike: 0, premium: 0 })
const suggest = () => {
  cap.strike = Math.round((c.value.strike + (c.value.kind === 'CE' ? 1 : -1) * m.value.spot * 0.008) / index.value.step) * index.value.step
  cap.premium = Math.max(0.5, Math.round(price(c.value.kind, m.value.spot, cap.strike, minutes.value, iv.value ?? 0.14) * 2) / 2)
}
watch([capped, () => c.value.kind, () => c.value.strike, () => m.value.index], () => { if (capped.value) suggest() })
const wrong = computed(() => (c.value.kind === 'CE' ? cap.strike <= c.value.strike : cap.strike >= c.value.strike))
const hedge = computed(() => (capped.value && !wrong.value ? { ...cap } : undefined))

const out = computed(() => (c.value.kind === 'CE' ? c.value.strike > m.value.spot : c.value.strike < m.value.spot))
const chance = computed(() => (out.value ? Math.round(touchChance(m.value.spot, c.value.strike, minutes.value, iv.value!) * 100) : 100))
const best = computed(() => sellerBest(position.value, hedge.value))
const hit = computed(() => sellerShock(position.value, iv.value!, 1, hedge.value))
const verdict = computed(() => (out.value ? `About ${Math.max(1, chance.value)} times in 100, ${index.value.name} would touch ${c.value.strike.toLocaleString('en-IN')} before expiry.`
  : `${index.value.name} is already past your strike. You’re starting on the wrong side of it.`))
const days = computed(() => (best.value > 0 ? Math.ceil(-hit.value / best.value) : 0))
const context = computed(() => {
  if (best.value <= 0) return 'After charges, there’s nothing left to earn here, even if everything goes right.'
  if (hit.value >= 0) return 'That’s what this premium implies. Markets don’t always read the textbook.'
  return days.value > 1 ? `One sudden 1% move would take back the best result of ${days.value} trades like this.` : 'A sudden 1% move would cost about as much as this trade can ever make.'
})
const stats = computed(() => [
  { label: 'Most you can make, after charges', value: rupees(best.value), bad: best.value <= 0 },
  { label: 'Cost of a sudden 1% move', value: rupees(hit.value), bad: hit.value < 0 },
  { label: `Points to your strike`, value: points(Math.abs(c.value.strike - m.value.spot)) },
])
const rows = computed(() => {
  const list = [0.5, 1, 1.5, 2, 3].map((pct) => ({ pct, points: (m.value.spot * pct) / 100, net: sellerShock(position.value, iv.value!, pct, hedge.value) }))
  const most = Math.max(1, ...[0.5, 1, 1.5, 2, 3].map((pct) => Math.abs(sellerShock(position.value, iv.value!, pct))))
  return list.map((r) => ({ ...r, width: Math.round(Math.max(2, (Math.abs(r.net) / most) * 100)) }))
})
</script>
