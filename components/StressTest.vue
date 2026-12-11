<template>
  <div class="on-dark flex flex-col overflow-hidden rounded-panel">
    <div class="grid lg:flex-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div class="order-2 flex flex-col gap-3 p-6 sm:p-9 lg:order-1 lg:justify-center lg:gap-[min(0.75rem,1svh)] lg:py-[min(2.25rem,3svh)] lg:pr-4 xl:px-12" @input="touched = true">
        <template v-if="trader">
          <RangeField v-model="win" :label="t.win" :min="20" :max="75" :step="1" :shown="`${win}%`" />
          <RangeField v-model="ratio" :label="t.ratio" :min="0.5" :max="4" :step="0.1" :shown="`${ratio.toFixed(1)}×`" />
          <RangeField v-model="risk" :label="t.risk" :min="0.5" :max="10" :step="0.1" :shown="`${Number(risk.toFixed(1))}%`" />
        </template>
        <template v-else>
          <RangeField v-model="people" :label="t.people" :min="1" :max="30" :step="1" :shown="`${people}`" />
          <RangeField v-model="hours" :label="t.hours" :min="1" :max="40" :step="1" :shown="fill(t.hoursUnit, { n: hours })" />
          <RangeField v-model="cost" :label="t.cost" :min="80" :max="1500" :step="10" :shown="rupees(cost)" />
        </template>
        <p class="mt-2 text-xl font-semibold leading-snug sm:text-2xl" aria-live="polite">{{ verdict }}</p>
        <p class="text-[0.9375rem] text-soft">{{ t.note }}</p>
      </div>

      <div class="order-1 flex min-w-0 flex-col p-6 pb-0 sm:p-9 lg:order-2 lg:py-[min(2.25rem,3svh)] lg:pl-4">
        <dl class="order-1 grid gap-4 sm:grid-cols-3 lg:order-2 lg:mt-[min(1.5rem,2svh)]" :class="trader ? 'grid-cols-3' : 'grid-cols-2'">
          <div v-for="(r, i) in results" :key="r.label" class="flex flex-col-reverse justify-end" :class="!trader && i === 0 && 'col-span-2 sm:col-span-1'">
            <dt class="mt-1 text-[0.9375rem] leading-snug text-soft">{{ r.label }}</dt>
            <dd class="whitespace-nowrap text-2xl font-semibold tabular-nums leading-none sm:text-4xl" :class="i === 0 && 'text-loss'">{{ r.value }}</dd>
          </div>
        </dl>
        <div class="relative order-2 mt-5 h-52 sm:h-80 lg:order-1 lg:mt-0 lg:h-auto lg:min-h-[11.5rem] lg:flex-1" :class="trader && 'max-sm:-mx-5'">
          <RiskAbacus v-if="trader" :lost="Math.round(run.broke * 100)" :aria-label="t.chart" class="absolute inset-0" />
          <canvas v-else ref="chart" class="absolute inset-0 h-full w-full" role="img" :aria-label="verdict" />
        </div>
        <div v-if="trader" class="order-3 mt-2 font-semibold lg:order-1">
          <div class="flex justify-between gap-4"><span class="text-loss">{{ fill(t.ends[0]!, { n: Math.round(run.broke * 100) }) }}</span><span class="text-iris">{{ fill(t.ends[1]!, { n: 100 - Math.round(run.broke * 100) }) }}</span></div>
        </div>
        <p v-if="trader" class="order-4 mt-3 text-[0.9375rem] text-soft lg:mt-[min(1.5rem,1.6svh)]">{{ t.chart }}</p>
      </div>
    </div>

    <Transition name="open">
      <div v-if="touched" class="open grid">
        <div class="min-h-0 overflow-hidden">
          <div class="bg-raised p-6 sm:p-9">
            <QuickLead :title="trader ? t.offerTrader : t.offerBusiness" :body="t.offerBody" :button="t.offerButton" :need="trader ? 'Stress test' : 'Automation plan'" :note="note" source="Stress test" />
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { copy, fill } from '~/data/copy'
import { busywork, stress } from '~/lib/simulate'
import { useAudience, useRisk, useWeeklyHours } from '~/composables/useLead'

const t = copy.stressTest
const audience = useAudience()
const trader = computed(() => audience.value === 'trader')
const touched = ref(false)
const win = ref(45), ratio = ref(1.3), risk = useRisk()
const people = ref(2), hours = ref(8), cost = ref(250)
// The hero slider and these two always describe the same team
const weekly = useWeeklyHours()
watch(weekly, (h) => {
  if (h === Math.min(32, people.value * hours.value)) return
  people.value = Math.max(1, Math.ceil(h / 8)); hours.value = Math.max(1, Math.round(h / people.value))
})
watch([people, hours], ([p, h]) => { weekly.value = Math.min(32, p * h) })
const rupees = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`

const run = computed(() => stress(win.value, ratio.value, risk.value, 0))
const half = computed(() => stress(win.value, ratio.value, risk.value / 2, 0))
const busy = computed(() => busywork(people.value, hours.value, cost.value))

const results = computed(() => trader.value
  ? [
      { label: t.broke, value: `${Math.round(run.value.broke * 100)}%` },
      { label: t.streak, value: fill(t.streakUnit, { n: run.value.streak }) },
      { label: t.even, value: `${Math.round(run.value.evenWin * 100)}%` },
    ]
  : [
      { label: t.yearly, value: rupees(busy.value.yearly) },
      { label: t.yearHours, value: busy.value.yearHours.toLocaleString('en-IN') },
      { label: t.saved, value: rupees(busy.value.saved) },
    ])

const verdict = computed(() => {
  if (!trader.value) return fill(t.days, { n: busy.value.days.toLocaleString('en-IN') })
  const n = Math.round(run.value.broke * 100), h = Math.round(half.value.broke * 100)
  if (run.value.edge <= 0) return t.verdicts.losing
  if (n >= 10 && h <= n - 5) return fill(t.verdicts.high, { n, half: h })
  if (n >= 5) return fill(t.verdicts.middle, { n })
  return t.verdicts.low
})
const note = computed(() => trader.value
  ? `Win ${win.value}%, ratio ${ratio.value}, risk ${risk.value}%`
  : `${people.value} people, ${hours.value} hours a week, ₹${cost.value} an hour`)

/* ---------- Chart ---------- */
const chart = ref<HTMLCanvasElement>()
let reveal = 1, raf = 0, watcher: ResizeObserver | undefined
const colour = (name: string, alpha = 1) => `rgb(${getComputedStyle(chart.value!).getPropertyValue(`--${name}`)} / ${alpha})`

const draw = () => {
  const c = chart.value
  if (!c?.clientWidth) return
  const W = c.clientWidth, H = c.clientHeight, d = Math.min(2, devicePixelRatio)
  if (c.width !== W * d) { c.width = W * d; c.height = H * d }
  const g = c.getContext('2d')!
  g.setTransform(d, 0, 0, d, 0, 0)
  g.clearRect(0, 0, W, H)
  drawDays(g, W, H)
}

const drawDays = (g: CanvasRenderingContext2D, W: number, H: number) => {
  const total = people.value * 250, lost = busy.value.days, pad = 28
  const n = Math.min(total, 3000), size = Math.sqrt(((W - pad * 2) * (H - pad * 2)) / n)
  const cols = Math.max(1, Math.floor((W - pad * 2) / size)), rows = Math.ceil(n / cols)
  const s = Math.min((W - pad * 2) / cols, (H - pad * 2) / rows), gap = Math.max(1, s * 0.16)
  const ox = (W - s * cols) / 2, oy = (H - s * rows) / 2, shown = n * reveal
  for (let i = 0; i < shown; i++) {
    g.fillStyle = i < (lost * n) / total ? colour('loss') : colour('iris', 0.25)
    g.beginPath(); g.roundRect(ox + (i % cols) * s, oy + Math.floor(i / cols) * s, s - gap, s - gap, Math.min(4, s * 0.2)); g.fill()
  }
}

const play = () => {
  cancelAnimationFrame(raf)
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { reveal = 1; return draw() }
  const start = performance.now()
  const tick = (now: number) => {
    reveal = Math.min(1, (now - start) / 1100); draw()
    if (reveal < 1) raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)
}
// The squares fill in each time the business side is opened.
watch(chart, (c) => {
  watcher?.disconnect()
  if (!c) return
  watcher = new ResizeObserver(draw); watcher.observe(c)
  play()
}, { flush: 'post' })
onMounted(draw)
watch([people, hours, cost], () => { cancelAnimationFrame(raf); reveal = 1; draw() })
onBeforeUnmount(() => { cancelAnimationFrame(raf); watcher?.disconnect() })
</script>

<style scoped>
.open { grid-template-rows: 1fr; transition: grid-template-rows 0.36s cubic-bezier(.2,.8,.2,1); }
.open-enter-from, .open-leave-to { grid-template-rows: 0fr; }
</style>
