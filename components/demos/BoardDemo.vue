<template>
  <div class="rounded-panel bg-tint p-3 max-sm:-mx-3 sm:p-7 lg:flex lg:flex-col lg:p-10">
    <div class="flex flex-wrap gap-2" role="group" :aria-label="t.branches">
      <button v-for="b in names" :key="b" type="button" class="chip" :aria-pressed="branch === b" @click="branch = b">{{ b }}</button>
    </div>

    <dl class="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-3">
      <div v-for="(f, i) in tiles" :key="f.label" class="flex flex-col-reverse justify-end rounded-2xl bg-page p-4 sm:p-5" :class="i === 2 && 'col-span-2 lg:col-span-1'">
        <dt class="mt-1 text-[0.9375rem] text-soft">{{ f.label }}</dt>
        <dd class="whitespace-nowrap text-xl font-semibold leading-none tabular-nums sm:text-3xl" :class="i === 2 && 'text-loss'">{{ f.value }}</dd>
      </div>
    </dl>

    <div class="mt-3 grid gap-3 lg:flex-1 lg:grid-cols-2">
      <div class="rounded-2xl bg-page p-4 sm:p-5">
        <p class="font-semibold">{{ t.sales }}</p>
        <div class="mt-4 grid gap-3">
          <button v-for="b in branches" :key="b.name" type="button" class="grid grid-cols-[5.5rem_1fr] items-center gap-3 text-left" @click="branch = b.name">
            <span class="text-[0.9375rem]" :class="dim(b.name) ? 'text-soft' : 'font-semibold'">{{ b.name }}</span>
            <span class="relative flex h-9 items-center">
              <span class="h-full origin-left rounded-md transition-[width,background-color] duration-500" :class="dim(b.name) ? 'bg-line' : 'bg-iris'" :style="{ width: `${(b.sales / 46) * 68}%` }" />
              <span class="ml-2 text-[0.9375rem] font-semibold tabular-nums">₹{{ b.sales }}L</span>
            </span>
          </button>
        </div>
      </div>

      <div class="rounded-2xl bg-page p-4 sm:p-5">
        <p class="mb-3 font-semibold">{{ t.call }}</p>
        <p v-if="!late.length" class="mt-3 text-soft">{{ ui.demo.noDues }}</p>
        <div v-for="d in late" :key="d.name" class="border-t border-line first-of-type:border-0">
          <button type="button" class="flex min-h-[3.25rem] w-full items-center justify-between gap-3 text-left" :aria-expanded="open === d.name" @click="open = open === d.name ? '' : d.name">
            <span><span class="block font-semibold leading-tight">{{ d.name }}</span><span class="text-[0.9375rem] text-soft">{{ fill(ui.demo.days, { n: d.days }) }}</span></span>
            <span class="font-semibold tabular-nums">₹{{ d.amount.toLocaleString('en-IN') }}</span>
          </button>
          <div class="grid transition-[grid-template-rows] duration-300" :class="open === d.name ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'">
            <p class="min-h-0 overflow-hidden"><span class="mb-3 block rounded-xl bg-tint p-3 text-[0.9375rem]">{{ fill(ui.demo.reminder, { name: d.name, amount: d.amount.toLocaleString('en-IN') }) }}</span></p>
          </div>
        </div>
      </div>
    </div>
    <p class="mt-4 text-[0.9375rem] text-soft">{{ t.note }}</p>
  </div>
</template>

<script setup lang="ts">
import { copy, fill } from '~/data/copy'
import { ui } from '~/data/copy-ui'

const t = copy.demos.board
const branches = [
  { name: 'Vellore', sales: 46, stock: 31, dues: [{ name: 'Sri Murugan Stores', amount: 184000, days: 61 }, { name: 'Anbu Traders', amount: 42500, days: 18 }] },
  { name: 'Arcot', sales: 28, stock: 22, dues: [{ name: 'Green Field Agro', amount: 96000, days: 47 }] },
  { name: 'Ranipet', sales: 35, stock: 18, dues: [] },
  { name: 'Walajah', sales: 17, stock: 26, dues: [{ name: 'Lakshmi Agencies', amount: 61200, days: 34 }] },
]
const names = [t.all, ...branches.map((b) => b.name)]
const branch = ref(t.all)
const open = ref('')
const dim = (name: string) => branch.value !== t.all && branch.value !== name
const picked = computed(() => branches.filter((b) => !dim(b.name)))
const late = computed(() => picked.value.flatMap((b) => b.dues).sort((a, b) => b.days - a.days).slice(0, 3))
const total = computed(() => ({
  sales: picked.value.reduce((s, b) => s + b.sales, 0),
  stock: picked.value.reduce((s, b) => s + b.stock, 0),
  dues: picked.value.flatMap((b) => b.dues).reduce((s, d) => s + d.amount, 0) / 1e5,
}))

/** Numbers count to their new value instead of jumping. */
const now = reactive({ sales: 0, stock: 0, dues: 0 })
let raf = 0
watch(total, (to, was) => {
  if (!was || import.meta.server) return Object.assign(now, to)
  cancelAnimationFrame(raf)
  const from = { ...now }, start = performance.now()
  const tick = (t: number) => {
    const q = Math.min(1, (t - start) / 380), e = 1 - (1 - q) ** 3
    for (const k of ['sales', 'stock', 'dues'] as const) now[k] = from[k] + (to[k] - from[k]) * e
    if (q < 1) raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)
}, { immediate: true })
onBeforeUnmount(() => cancelAnimationFrame(raf))

const tiles = computed(() => [
  { label: t.sales, value: now.sales < 100 ? `₹${now.sales.toFixed(0)} lakh` : `₹${(now.sales / 100).toFixed(2)} crore` },
  { label: t.stock, value: `₹${now.stock.toFixed(0)} lakh` },
  { label: t.dues, value: `₹${now.dues.toFixed(2)} lakh` },
])
</script>
