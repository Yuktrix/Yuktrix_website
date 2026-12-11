<template>
  <ToolFrame name="Option payoff chart">
    <template #inputs>
      <div class="grid gap-4">
        <label class="block"><span class="mb-1.5 block font-medium">Start with</span>
          <select v-model="preset" class="field" @change="load"><option v-for="(p, k) in PRESETS" :key="k" :value="k">{{ p.name }}</option></select>
        </label>
        <IndexFields @change="load" />
        <div class="grid grid-cols-2 gap-4">
          <NumField v-model="m.spot" :label="`${index.name} is at`" :min="1" :max="500000" />
          <label class="block"><span class="mb-1.5 block font-medium">Expires</span>
            <select v-model.number="m.days" class="field"><option v-for="d in 23" :key="d" :value="d - 1">{{ d === 1 ? 'Today' : d === 2 ? 'Next trading day' : `In ${d - 1} trading days` }}</option></select>
          </label>
        </div>
        <fieldset v-for="(l, i) in legs" :key="i" class="rounded-xl bg-tint p-4">
          <legend class="sr-only">Option {{ i + 1 }}</legend>
          <div class="mb-3 flex items-center gap-2">
            <select v-model="l.side" class="field !min-h-[2.75rem] !px-3 font-semibold" :aria-label="`Option ${i + 1}: buy or sell`"><option value="buy">Buy</option><option value="sell">Sell</option></select>
            <select v-model="l.kind" class="field !min-h-[2.75rem] !px-3 font-semibold" :aria-label="`Option ${i + 1}: call or put`"><option value="CE">Call</option><option value="PE">Put</option></select>
            <button type="button" class="min-h-[2.75rem] shrink-0 px-2 font-semibold text-iris disabled:opacity-40" :disabled="legs.length === 1" @click="legs.splice(i, 1)">Remove</button>
          </div>
          <div class="grid grid-cols-[1.4fr_1.2fr_0.8fr] gap-2">
            <NumField v-model="l.strike" label="Strike" :min="1" :max="500000" /><NumField v-model="l.premium" label="Premium" rupee :min="0.05" :max="50000" /><NumField v-model="l.lots" label="Lots" :min="1" :max="500" whole />
          </div>
        </fieldset>
        <button v-if="legs.length < 4" type="button" class="btn-line" @click="add">Add an option</button>
      </div>
    </template>
    <p class="text-2xl font-semibold leading-snug sm:text-3xl" aria-live="polite">{{ verdict }}</p>
    <p class="mt-2 text-soft">{{ context }}</p>
    <figure class="mt-6">
      <div class="relative h-64 sm:h-80">
        <svg class="absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none" role="img" :aria-label="verdict">
          <path :d="chart.gain" class="fill-good" fill-opacity="0.2" /><path :d="chart.loss" class="fill-loss" fill-opacity="0.24" />
          <path :d="`M0 ${chart.zero}H100`" class="stroke-soft" stroke-opacity="0.5" vector-effect="non-scaling-stroke" />
          <path :d="`M${chart.here} 0V100`" class="stroke-soft" stroke-opacity="0.5" stroke-dasharray="4 5" vector-effect="non-scaling-stroke" />
          <path :d="chart.now" class="stroke-iris" fill="none" stroke-width="2" stroke-dasharray="6 5" vector-effect="non-scaling-stroke" />
          <path :d="chart.end" class="stroke-ink" fill="none" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
        </svg>
      </div>
      <div class="mt-2 flex justify-between text-[0.9375rem] tabular-nums text-soft"><span>{{ points(chart.lo) }}</span><span>Now {{ points(m.spot) }}</span><span>{{ points(chart.hi) }}</span></div>
      <figcaption class="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[0.9375rem] text-soft">
        <span class="flex items-center gap-2"><span class="h-1 w-6 rounded bg-ink" />At expiry</span><span class="flex items-center gap-2"><span class="w-6 border-t-2 border-dashed border-iris" />Right now, by estimate</span>
      </figcaption>
    </figure>
    <ToolStats class="mt-7" :items="stats" />
    <p class="mt-5 text-[0.9375rem] text-soft">Before charges. Example premiums are estimates, so type in the real ones. Your broker decides the margin.</p>
  </ToolFrame>
</template>

<script setup lang="ts">
import IndexFields from '~/components/tools/IndexFields.vue'
import NumField from '~/components/tools/NumField.vue'
import ToolFrame from '~/components/tools/ToolFrame.vue'
import ToolStats from '~/components/tools/ToolStats.vue'
import { payoffAt, payoffSummary, price, impliedVol, type Kind, type Leg, type Side } from '~/lib/options'
import { points, rupees, useMarket } from '~/composables/useOption'

type Draft = [side: Side, kind: Kind, away: number]
// `away` is how far the strike sits from the index, in percent
const PRESETS: Record<string, { name: string; legs: Draft[] }> = {
  call: { name: 'Buy a call', legs: [['buy', 'CE', 0]] },
  put: { name: 'Buy a put', legs: [['buy', 'PE', 0]] },
  bull: { name: 'Bull call spread', legs: [['buy', 'CE', 0], ['sell', 'CE', 0.8]] },
  bear: { name: 'Bear put spread', legs: [['buy', 'PE', 0], ['sell', 'PE', -0.8]] },
  straddle: { name: 'Short straddle', legs: [['sell', 'CE', 0], ['sell', 'PE', 0]] },
  strangle: { name: 'Short strangle', legs: [['sell', 'CE', 0.8], ['sell', 'PE', -0.8]] },
  condor: { name: 'Iron condor', legs: [['sell', 'CE', 0.8], ['buy', 'CE', 1.6], ['sell', 'PE', -0.8], ['buy', 'PE', -1.6]] },
  fly: { name: 'Iron butterfly', legs: [['sell', 'CE', 0], ['sell', 'PE', 0], ['buy', 'CE', 1.2], ['buy', 'PE', -1.2]] },
}
const { m, index, minutes } = useMarket()
const preset = ref('condor')
const make = ([side, kind, away]: Draft): Leg => {
  const strike = Math.round((m.value.spot * (1 + away / 100)) / index.value.step) * index.value.step
  return { side, kind, strike, lots: 1, premium: Math.max(0.5, Math.round(price(kind, m.value.spot, strike, minutes.value, 0.14) * 2) / 2) }
}
const legs = ref<Leg[]>(PRESETS.condor!.legs.map(make))
const load = () => { legs.value = PRESETS[preset.value]!.legs.map(make) }
const add = () => legs.value.push(make(['buy', 'CE', 0.4]))

const s = computed(() => payoffSummary(legs.value, m.value.lot, m.value.spot))
const uncapped = computed(() => s.value.worst === -Infinity || s.value.fallRisk)
const verdict = computed(() => (uncapped.value ? 'There’s no ceiling on what this can lose.' : s.value.best === Infinity ? `The most you can lose is ${rupees(-s.value.worst)}.`
  : `You’re risking ${rupees(-Math.min(0, s.value.worst))} to make ${rupees(Math.max(0, s.value.best))}.`))
const context = computed(() => {
  const e = s.value.evens
  if (uncapped.value) return 'The profit is limited and the loss isn’t. A bought option further out would put a floor under it.'
  if (!e.length) return 'It never crosses break-even at expiry. Check the premiums.'
  return e.length === 2 ? `It breaks even at expiry if ${index.value.name} closes at ${points(e[0]!)} or ${points(e[1]!)}.` : `It breaks even at expiry if ${index.value.name} closes at ${points(e[0]!)}.`
})
const stats = computed(() => [
  { label: 'Most you can make', value: s.value.best === Infinity ? 'No limit' : rupees(s.value.best) },
  { label: 'Most you can lose', value: uncapped.value ? 'No limit' : rupees(-Math.min(0, s.value.worst)), bad: true },
  { label: 'Break-even', value: s.value.evens.map(points).join(', ') || 'None' },
])
const vols = computed(() => legs.value.map((l) => impliedVol(l.kind, l.premium, m.value.spot, l.strike, minutes.value) ?? 0.14))
const nowAt = (spot: number) => legs.value.reduce((sum, l, i) => sum + (l.side === 'buy' ? 1 : -1) * (price(l.kind, spot, l.strike, minutes.value, vols.value[i]!) - l.premium) * l.lots * m.value.lot, 0)

const chart = computed(() => {
  const strikes = legs.value.map((l) => l.strike), reach = Math.max(m.value.spot * 0.02, ...strikes.map((k) => Math.abs(k - m.value.spot) * 1.5))
  const lo = m.value.spot - reach, hi = m.value.spot + reach, N = 120
  const xs = Array.from({ length: N + 1 }, (_, i) => lo + ((hi - lo) * i) / N).concat(strikes.filter((k) => k > lo && k < hi)).sort((a, b) => a - b)
  const end = xs.map((x) => payoffAt(legs.value, m.value.lot, x)), now = xs.map(nowAt)
  const top = Math.max(1, ...end, ...now), bottom = Math.min(-1, ...end, ...now), pad = (top - bottom) * 0.06
  const X = (x: number) => (((x - lo) / (hi - lo)) * 100).toFixed(2), Y = (v: number) => (100 - ((v - bottom + pad) / (top - bottom + pad * 2)) * 100).toFixed(2)
  const line = (a: number[]) => a.map((v, i) => `${i ? 'L' : 'M'}${X(xs[i]!)} ${Y(v)}`).join('')
  const area = (a: number[]) => `${line(a)}L100 ${Y(0)}L0 ${Y(0)}Z`
  return { lo, hi, zero: Y(0), here: X(m.value.spot), end: line(end), now: line(now), gain: area(end.map((v) => Math.max(0, v))), loss: area(end.map((v) => Math.min(0, v))) }
})
</script>
