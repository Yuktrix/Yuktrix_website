<template>
  <section class="on-dark section" data-hide-bar>
    <div class="wrap">
      <h2>{{ t.hardTitle }}</h2>
      <p class="lead mt-3 text-soft">{{ t.hard.intro }}</p>
      <div class="mt-8 lg:grid lg:grid-cols-[2fr_1fr] lg:items-center lg:gap-10">
        <div class="-mx-5 h-[clamp(16rem,40svh,20rem)] sm:-mx-8 lg:mx-0 lg:h-[26rem]"><StrategyStage :view="view" /></div>
        <div class="min-h-[13rem]" aria-live="polite">
          <p class="text-2xl font-semibold leading-snug" :class="act === 4 && chose === 'wait' && 'text-loss'">{{ words }}</p>
          <div class="mt-6 grid gap-3">
            <template v-if="act === 0 || act === 2"><button type="button" class="btn-go" @click="pick('out')">{{ t.hard.out }}</button><button type="button" class="btn-line" @click="pick('wait')">{{ t.hard.wait }}</button></template>
            <button v-else-if="act === 1" type="button" class="btn-go" @click="act = 2">{{ t.hard.tomorrow }}</button>
            <button v-else type="button" class="btn-line" @click="act = 0">{{ t.hard.again }}</button>
          </div>
        </div>
      </div>

      <div class="mt-16 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div><h3 class="!text-2xl">{{ t.emotionTitle }}</h3><p class="mt-3 text-lg">{{ lesson.emotion }}</p></div>
        <p class="text-2xl font-semibold leading-snug sm:text-3xl">{{ t.followTitle }}</p>
      </div>
      <div class="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div v-for="l in lists" :key="l.title"><h3 class="mb-2 !text-xl">{{ l.title }}</h3><ul><li v-for="x in l.items" :key="x" class="border-t border-line py-3.5">{{ x }}</li></ul></div>
      </div>
      <div class="on-light mt-10 rounded-panel bg-page p-6 text-ink sm:p-9" data-lead-form>
        <QuickLead :title="t.offer" :body="t.offerBody" :button="t.offerButton" need="Automate my trading" :source="`Strategy: ${lesson.name}`" />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import StrategyStage from '~/components/strategy/StrategyStage.vue'
import { strategyCopy as t } from '~/data/strategies'
import type { Candle, Lesson, Mark, View } from '~/lib/strategy/types'

const props = defineProps<{ lesson: Lesson }>()
const lists = computed(() => [{ title: t.computer, items: props.lesson.follows }, { title: t.you, items: props.lesson.decides }])

/* An invented trade, two days running: the stop is hit, it comes back; the stop is hit, it doesn't. */
const START: Candle[] = [[44, 47, 43, 46], [46, 48, 45, 47.5], [47.5, 49, 46, 46.8], [46.8, 52, 46.5, 51.5], [51.5, 54, 51, 53], [53, 53.5, 50, 50.6], [50.6, 51.4, 47, 47.5], [47.5, 48, 43.6, 44.2], [44.2, 44.8, 40.4, 40.8]]
const days: Candle[][] = [
  [...START, [40.8, 45.5, 40.2, 45], [45, 50, 44.6, 49.4], [49.4, 54.6, 49, 54]],
  [...START, [40.8, 41.2, 34, 34.6], [34.6, 36, 28, 28.6], [28.6, 29.2, 20.5, 21]],
]
const STOP: Mark = { type: 'level', from: 4, to: 11, y: 41, tone: 'bad', label: 'Your stop' }
const BOUGHT: Mark = { type: 'point', at: 3, y: 52, tone: 'good', label: 'You bought' }
const act = ref(0), chose = ref<'out' | 'wait'>('out')
const pick = (c: 'out' | 'wait') => { chose.value = c; act.value += act.value === 0 ? 1 : 2 }
const words = computed(() => [t.hard.ask, chose.value === 'wait' ? t.hard.bounceWaited : t.hard.bounceLeft, t.hard.askAgain, '', chose.value === 'wait' ? t.hard.endWaited : t.hard.endLeft][act.value])
const view = computed<View>(() => {
  const candles = days[act.value > 1 ? 1 : 0]!, over = act.value === 1 || act.value === 4
  const marks: Mark[] = act.value === 4 ? [STOP, { type: 'zone', from: 9, to: 11, low: 21, high: 41, tone: 'bad', label: 'The extra loss' }] : [BOUGHT, STOP]
  return { id: `hard:${act.value}`, candles, lines: [], upto: over ? candles.length : START.length, marks, old: [] }
})
</script>
