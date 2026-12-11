<template>
  <svg :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="label" class="block h-full w-full">
    <g v-for="(z, i) in zones" :key="`z${i}`"><rect :x="z.x" :y="z.y" :width="z.w" :height="z.h" rx="3" :fill="z.bad ? '#f2641c' : '#93a5ff'" :opacity="z.line ? 1 : 0.28" /></g>
    <polyline v-for="(p, i) in curves" :key="`c${i}`" :points="p" fill="none" :stroke="dark ? LINES[i] : ['#3a48c8', '#8a6fe8', '#d06a9c'][i]" stroke-width="2.5" stroke-linejoin="round" />
    <g v-for="c in bars" :key="c.x" :fill="c.color"><rect :x="c.x - c.w * 0.11" :y="c.top" :width="c.w * 0.22" :height="c.tall" :rx="c.w * 0.11" /><rect :x="c.x - c.w / 2" :y="c.y" :width="c.w" :height="c.h" :rx="Math.min(c.w, c.h) * 0.28" /></g>
    <circle v-for="(d, i) in dots" :key="`d${i}`" :cx="d.x" :cy="d.y" r="6" :fill="d.bad ? '#f2641c' : dark ? '#fff' : '#12163f'" />
  </svg>
</template>

<script setup lang="ts">
import { frameOf, LINES, type View } from '~/lib/strategy/types'

/** The same picture as the 3D laptop, drawn flat: used before 3D loads, and where it can't. */
const props = withDefaults(defineProps<{ view: View; label?: string; dark?: boolean; width?: number; height?: number; pad?: number; tell?: number }>(), { label: '', dark: false, width: 600, height: 340, pad: 30, tell: undefined })
const W = computed(() => props.width), H = computed(() => props.height)
const f = computed(() => (props.tell === undefined ? frameOf(props.view) : { columns: props.view.upto, low: Math.min(...props.view.candles.map((c) => c[2])), high: Math.max(...props.view.candles.map((c) => c[1])) }))
const P = computed(() => (W.value - props.pad * 0.6) / f.value.columns)
const X = (k: number) => props.pad * 0.3 + (k + 0.5) * P.value
const Y = (v: number) => props.pad + ((f.value.high - v) / (f.value.high - f.value.low)) * (H.value - props.pad * 2)
const r = (n: number) => Math.round(n * 100) / 100
const bars = computed(() => props.view.candles.slice(0, props.view.upto).map(([o, h, l, c], k) => {
  const w = P.value * 0.62, up = c >= o, loud = props.tell === undefined || k === props.tell
  return { x: r(X(k)), w: r(w), top: r(Y(h)), tall: r(Math.max(1, Y(l) - Y(h))), y: r(Math.min(Y(o), Y(c))), h: r(Math.max(w * 0.3, Math.abs(Y(o) - Y(c)))), color: loud ? (up ? (props.dark ? '#6f83ff' : '#4f63ea') : (props.dark ? '#ff4f93' : '#d01b66')) : up ? '#b9c3f6' : '#f3b6d0' }
}))
const zones = computed(() => [...props.view.old, ...props.view.marks].flatMap((m) => (m.type === 'point' ? [] : [{ x: r(X(m.from) - P.value / 2), w: r((m.to - m.from + 1) * P.value), bad: m.tone === 'bad', line: m.type === 'level', y: r(m.type === 'zone' ? Y(m.high) : Y(m.y) - 1.5), h: r(m.type === 'zone' ? Math.max(3, Y(m.low) - Y(m.high)) : 3) }])))
const dots = computed(() => props.view.marks.flatMap((m) => (m.type === 'point' ? [{ x: r(X(m.at)), y: r(Y(m.y)), bad: m.tone === 'bad' }] : [])))
const curves = computed(() => props.view.lines.map((l) => l.values.slice(0, props.view.upto).flatMap((v, k) => (v === null ? [] : [`${r(X(k))},${r(Y(v))}`])).join(' ')))
</script>
