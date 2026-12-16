<template>
  <div class="flex flex-col">
    <div class="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
      <div>
        <component :is="heading">{{ t.title }}</component>
        <p class="lead mt-3 text-soft lg:mt-2 lg:!max-w-none">{{ t.lead }}</p>
      </div>
      <label v-if="!fixed" class="block shrink-0 lg:w-[21rem]">
        <span class="mb-1.5 block font-medium">{{ t.business }}</span>
        <span class="relative block">
          <select v-model="slug" class="field cursor-pointer appearance-none !pr-11 font-semibold">
            <option v-for="b in businesses" :key="b.slug" :value="b.slug">{{ b.one }}</option>
          </select>
          <svg width="14" height="14" viewBox="0 0 12 12" fill="none" class="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2" aria-hidden="true"><path d="m2 4 4 4 4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </span>
      </label>
    </div>

    <div class="on-dark mt-7 grid overflow-hidden rounded-panel lg:mt-[min(1.5rem,2svh)] lg:flex-1 lg:grid-cols-[minmax(0,6fr)_minmax(0,7fr)]">
      <div class="order-2 flex flex-col p-5 sm:p-8 lg:order-1 lg:py-[min(1.75rem,2svh)] xl:px-10">
        <RangeField v-model="level" :label="t.slider" :min="0" :max="limits.length - 1" :step="1" :shown="limit ? rupees(limit) : t.none" />
        <p class="mt-2 text-xl font-semibold leading-snug lg:mt-0" aria-live="polite">{{ readout }}</p>
        <ul class="mt-4 lg:mt-[min(1rem,1.2svh)]">
          <li v-for="(d, i) in business.decisions" :key="business.slug + i" class="row flex min-h-[4.25rem] flex-wrap items-center gap-x-3 gap-y-2 border-t sm:flex-nowrap border-line py-2 lg:min-h-[min(4.25rem,6.9svh)] lg:py-[min(0.5rem,0.5svh)]">
            <span class="min-w-0 flex-1 leading-snug">
              <span class="block font-semibold">{{ d.what }}</span>
              <span class="why block text-[0.9375rem] text-soft">{{ d.hold ? fill(t.always, { hold: d.hold }) : d.why }}</span>
            </span>
            <span class="shrink-0 text-right">
              <span class="block font-semibold tabular-nums" :class="states[i] === 'refused' && 'text-soft line-through'">{{ rupees(d.amount) }}</span>
              <span v-if="states[i] === 'done'" class="inline-flex items-center gap-1 text-[0.9375rem] text-iris"><Tick />{{ t.its }}</span>
              <button v-else-if="states[i] !== 'wait'" type="button" class="-my-2 min-h-[2.75rem] text-[0.9375rem] text-soft" @click="answer(i)">{{ states[i] === 'approved' ? t.approved : t.refused }}, <span class="underline underline-offset-4">{{ t.undo }}</span></button>
            </span>
            <span v-if="states[i] === 'wait'" class="flex w-full shrink-0 gap-2 pb-1 sm:w-auto sm:gap-1.5 sm:pb-0">
              <button type="button" class="min-h-[2.75rem] flex-1 rounded-xl bg-action px-3 sm:flex-none text-[0.9375rem] font-semibold text-action-text transition-colors hover:bg-action-hover" :aria-label="`${t.approve}: ${d.what}`" @click="answer(i, 'approved')">{{ t.approve }}</button>
              <button type="button" class="min-h-[2.75rem] flex-1 rounded-xl border border-edge px-3 sm:flex-none text-[0.9375rem] font-semibold transition-colors hover:border-ink" :aria-label="`${t.refuse}: ${d.what}`" @click="answer(i, 'refused')">{{ t.refuse }}</button>
            </span>
          </li>
        </ul>
      </div>

      <div class="order-1 flex min-w-0 flex-col lg:order-2">
        <div class="relative h-60 sm:h-80 lg:h-auto lg:min-h-[16rem] lg:flex-1">
          <ShutterCanvas class="belt absolute inset-0" :limit="limit" :parcels="parcels" :none="t.none.split(' ').slice(0, 2).join(' ')" :aria-label="fill(t.picture, { done: count('done'), wait: count('wait') })" />
        </div>
        <div class="flex justify-between gap-4 px-5 font-semibold sm:px-8 lg:pb-[min(2rem,2.6svh)] xl:px-10">
          <span class="whitespace-nowrap text-action">{{ t.yours }}: {{ count('wait') }}</span>
          <span class="hidden font-normal text-[0.9375rem] text-soft sm:inline">{{ t.note }}</span>
          <span class="whitespace-nowrap text-iris">{{ t.its }}: {{ count('done') + count('approved') }}</span>
        </div>
      </div>
      <p class="order-3 px-5 pb-5 text-[0.9375rem] text-soft sm:hidden">{{ t.note }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { h } from 'vue'
import { businesses, findBusiness, limits, owner } from '~/data/businesses'
import { fill } from '~/data/copy'
import type { ParcelState } from '~/lib/hero/shutter'
import { useBusiness } from '~/composables/useLead'
import ShutterCanvas from './ShutterCanvas.vue'

/** `fixed` shows one business and hides the picker. */
const props = withDefaults(defineProps<{ fixed?: string; heading?: 'h1' | 'h2' }>(), { fixed: '', heading: 'h2' })
const t = owner.desk
const Tick = () => h('svg', { width: 14, height: 14, viewBox: '0 0 20 20', fill: 'none', 'aria-hidden': 'true' }, [h('path', { d: 'm3 10.5 4.5 4.5L17 5', stroke: 'currentColor', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })])

const chosen = useBusiness()
const slug = computed({ get: () => props.fixed || chosen.value, set: (s) => { chosen.value = s } })
const business = computed(() => findBusiness(slug.value) ?? businesses[0]!)
const level = ref(4)
const limit = computed(() => limits[level.value]!)
const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`

// What the owner answered by hand. A new business starts a new day.
const answers = ref<Record<number, 'approved' | 'refused'>>({})
watch(slug, () => { answers.value = {} })
const answer = (i: number, a?: 'approved' | 'refused') => {
  const next = { ...answers.value }
  if (a) next[i] = a
  else delete next[i]
  answers.value = next
}
const states = computed<ParcelState[]>(() => business.value.decisions.map((d, i) => answers.value[i] ?? (!d.hold && d.amount <= limit.value ? 'done' : 'wait')))
const parcels = computed(() => business.value.decisions.map((d, i) => ({ amount: d.amount, hold: !!d.hold, state: states.value[i]! })))
const count = (s: ParcelState) => states.value.filter((x) => x === s).length
const readout = computed(() => {
  const wait = count('wait'), all = states.value.length
  return fill(t.readout, { done: all - wait, all, wait: fill(t.waits[Math.min(2, wait)]!, { n: wait }) })
})
</script>

<style scoped>
/* The conveyor fades out instead of stopping at the edge */
.belt { mask-image: linear-gradient(to right, transparent, #000 9%, #000 93%, transparent); }
/* Short laptops: one line for the reason, smaller buttons */
@media (min-width: 1200px) and (max-height: 780px) {
  .row { min-height: 0; padding-block: 2px; line-height: 1.3; }
  .row button { min-height: 2.25rem; }
  .why { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 1; overflow: hidden; }
}
</style>
