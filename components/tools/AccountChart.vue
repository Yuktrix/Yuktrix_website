<template>
  <figure>
    <figcaption class="font-semibold">Your account, trade by trade</figcaption>
    <ul class="mt-2 flex flex-wrap gap-x-7 gap-y-1">
      <li v-for="s in lines" :key="s.name" class="flex items-center gap-2"><span class="h-0.5 w-5 shrink-0" :style="{ background: s.color }" aria-hidden="true" /><span class="text-soft">{{ s.name }}</span><span class="font-semibold tabular-nums">{{ rupees(s.values.at(-1) ?? 0, true) }}</span></li>
    </ul>
    <div ref="box" class="relative mt-4 h-52 touch-pan-y sm:h-64" role="img" tabindex="0" :aria-label="label" @pointermove="move" @pointerleave="at = null" @blur="at = null" @keydown.right.prevent="step(1)" @keydown.left.prevent="step(-1)">
      <svg class="h-full w-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path v-for="g in grid" :key="g" :d="`M0 ${Y(g)}H100`" class="stroke-line" :stroke-opacity="g ? 0.7 : 1" :stroke-width="g ? 1 : 2" vector-effect="non-scaling-stroke" />
        <path v-if="at !== null" :d="`M${X(at)} 0V100`" class="stroke-edge" vector-effect="non-scaling-stroke" />
        <path v-for="s in lines" :key="s.name" :d="path(s.values)" :stroke="s.color" fill="none" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke" />
      </svg>
      <span v-for="g in grid" :key="g" class="pointer-events-none absolute left-0 -translate-y-full pb-0.5 text-sm tabular-nums text-soft" :style="{ top: `${Y(g)}%` }" aria-hidden="true">{{ rupees(g) }}</span>
      <template v-for="s in lines" :key="s.name"><span class="pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-page" :style="{ left: `${X(at ?? n)}%`, top: `${Y(full(s.values)[at ?? n]!)}%`, background: s.color }" aria-hidden="true" /></template>
      <div v-if="at !== null" class="pointer-events-none absolute top-0 z-10 rounded-lg border border-line bg-raised px-3 py-2 text-[0.9375rem]" :style="X(at) > 55 ? { right: `calc(${100 - X(at)}% + 12px)` } : { left: `calc(${X(at)}% + 12px)` }">
        <p class="text-soft">{{ at ? `After trade ${at}` : 'Start' }}</p>
        <p v-for="s in lines" :key="s.name" class="flex items-center gap-2 whitespace-nowrap"><span class="h-0.5 w-3.5" :style="{ background: s.color }" /><span class="font-semibold tabular-nums">{{ rupees(full(s.values)[at]!, true) }}</span><span class="text-soft">{{ s.short }}</span></p>
      </div>
    </div>
  </figure>
</template>

<script setup lang="ts">
import { rupees } from '~/composables/useOption'

const props = defineProps<{ lines: { name: string; short: string; color: string; values: number[] }[] }>()
const box = ref<HTMLElement>(), at = ref<number | null>(null)
const full = (v: number[]) => [0, ...v]
const n = computed(() => props.lines[0]?.values.length ?? 0)
const span = computed(() => {
  const all = props.lines.flatMap((l) => full(l.values)), top = Math.max(...all), low = Math.min(...all), raw = Math.max(1, top - low) / 4
  const size = 10 ** Math.floor(Math.log10(raw)), tick = [1, 2, 5, 10].map((k) => k * size).find((s) => s >= raw)!
  return { top: Math.ceil(top / tick) * tick || tick, low: Math.floor(low / tick) * tick, tick }
})
const grid = computed(() => Array.from({ length: Math.round((span.value.top - span.value.low) / span.value.tick) + 1 }, (_, k) => span.value.low + k * span.value.tick))
const X = (i: number) => (i / Math.max(1, n.value)) * 100
const Y = (v: number) => ((span.value.top - v) / (span.value.top - span.value.low)) * 100
const path = (v: number[]) => full(v).map((y, i) => `${i ? 'L' : 'M'}${X(i).toFixed(2)} ${Y(y).toFixed(2)}`).join('')
const move = (e: PointerEvent) => { const r = box.value!.getBoundingClientRect(); at.value = Math.max(0, Math.min(n.value, Math.round(((e.clientX - r.left) / r.width) * n.value))) }
const step = (d: number) => { at.value = Math.max(0, Math.min(n.value, (at.value ?? (d > 0 ? -1 : n.value + 1)) + d)) }
const label = computed(() => `After ${n.value} trades. ${props.lines.map((l) => `${l.name}: ${rupees(l.values.at(-1) ?? 0, true)}`).join('. ')}`)
</script>
