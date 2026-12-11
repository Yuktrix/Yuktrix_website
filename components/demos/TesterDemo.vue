<template>
  <div class="on-dark flex flex-col rounded-panel p-5 sm:p-8 lg:px-10 lg:py-[min(2.5rem,4svh)]">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div class="flex flex-wrap gap-2">
        <button v-for="(label, r) in t.rules" :key="r" type="button" class="chip" :aria-pressed="rule === r" @click="rule = r">{{ label }}</button>
      </div>
      <button type="button" role="switch" :aria-checked="costs" class="flex min-h-[2.75rem] items-center gap-3 font-semibold" @click="costs = !costs">
        <span class="relative h-8 w-14 rounded-full transition-colors" :class="costs ? 'bg-action' : 'bg-edge/50'"><span class="absolute left-1 top-1 h-6 w-6 rounded-full bg-white transition-transform" :class="costs && 'translate-x-6'" /></span>
        {{ t.costs }}
      </button>
    </div>

    <div ref="box" class="relative mt-6 h-60 sm:h-80 lg:h-auto lg:min-h-[11rem] lg:flex-1" @pointermove="look" @pointerdown="look" @pointerleave="at = -1">
      <svg class="absolute inset-0 h-full w-full overflow-visible" :viewBox="`0 0 ${W} ${H}`" preserveAspectRatio="none" role="img" :aria-label="summary">
        <line x1="0" :x2="W" :y1="y(1)" :y2="y(1)" class="stroke-line" stroke-dasharray="4 6" vector-effect="non-scaling-stroke" />
        <path :d="gap" class="fill-loss/30" />
        <path :d="line(result.before)" fill="none" class="stroke-iris transition-opacity" :class="peel > 0.02 ? 'opacity-50' : ''" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round" />
        <path v-if="peel > 0.02" :d="line(shown)" fill="none" class="stroke-loss" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round" />
        <line v-if="at >= 0" :x1="x(at)" :x2="x(at)" y1="0" :y2="H" class="stroke-edge" vector-effect="non-scaling-stroke" />
      </svg>
      <p v-if="at >= 0" class="pointer-events-none absolute top-0 whitespace-nowrap rounded-lg bg-raised px-3 py-1.5 text-[0.9375rem] font-medium tabular-nums" :style="{ left: `${Math.min(78, (at / last) * 100)}%` }">₹{{ (shown[at]! * 100).toFixed(0) }} from ₹100</p>
    </div>

    <dl class="mt-6 grid grid-cols-3 gap-4">
      <div v-for="f in figures" :key="f.label" class="flex flex-col-reverse justify-end">
        <dt class="mt-1 text-[0.9375rem] leading-snug text-soft">{{ f.label }}</dt>
        <dd class="text-2xl font-semibold leading-none tabular-nums sm:text-4xl" :class="f.hot && 'text-loss'">{{ f.value }}</dd>
      </div>
    </dl>
    <p class="mt-6 text-[0.9375rem] text-soft">{{ t.note }}</p>
  </div>
</template>

<script setup lang="ts">
import { copy } from '~/data/copy'
import { testRule, type Rule } from '~/lib/simulate'

const t = copy.demos.tester
const W = 800, H = 300
const rule = ref<Rule>('dip')
const costs = ref(false)
const peel = ref(0)
const at = ref(-1)
const box = ref<HTMLElement>()

const result = computed(() => testRule(rule.value))
const last = computed(() => result.value.before.length - 1)
const shown = computed(() => result.value.before.map((b, i) => b + (result.value.after[i]! - b) * peel.value))
const range = computed(() => {
  const all = [...result.value.before, ...result.value.after]
  return [Math.min(...all) - 0.02, Math.max(...all) + 0.02] as const
})
const x = (i: number) => (i / last.value) * W
const y = (v: number) => H - ((v - range.value[0]) / (range.value[1] - range.value[0])) * H
const points = (a: number[]) => a.map((v, i) => `${x(i).toFixed(1)} ${y(v).toFixed(1)}`)
const line = (a: number[]) => `M${points(a).join('L')}`
const gap = computed(() => (peel.value < 0.02 ? '' : `M${points(result.value.before).join('L')}L${points(shown.value).reverse().join('L')}Z`))

const rupee = (v: number) => `₹${(v * 100).toFixed(0)}`
const end = computed(() => ({ before: result.value.before.at(-1)!, after: result.value.after.at(-1)! }))
const figures = computed(() => [
  { label: t.trades, value: String(result.value.trades.length), hot: false },
  { label: `₹100, ${t.before.toLowerCase()}`, value: rupee(end.value.before), hot: false },
  { label: `₹100, ${t.after.toLowerCase()}`, value: costs.value ? rupee(end.value.after) : '?', hot: costs.value },
])
const summary = computed(() => `${t.rules[rule.value]}. ${figures.value.map((f) => `${f.label}: ${f.value}`).join('. ')}`)

const look = (e: PointerEvent) => {
  const r = box.value!.getBoundingClientRect()
  at.value = Math.round(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * last.value)
}
let raf = 0
watch(costs, (on) => {
  cancelAnimationFrame(raf)
  const from = peel.value, to = on ? 1 : 0, start = performance.now()
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { peel.value = to; return }
  const tick = (now: number) => {
    const q = Math.min(1, (now - start) / 700)
    peel.value = from + (to - from) * (1 - (1 - q) ** 3)
    if (q < 1) raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)
})
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>
