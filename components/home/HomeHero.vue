<template>
  <section class="hero relative overflow-hidden bg-tint" data-hero>
    <div ref="stageBox" class="stage" aria-hidden="true">
      <HeroCanvas :mode="audience" :account="result" :hours="weekly" />
    </div>

    <div class="wrap relative flex flex-col lg:min-h-[calc(100svh-4.75rem)] lg:pb-[min(2.5rem,4svh)] lg:pt-[min(3.5rem,4svh)]">
      <div class="contents lg:block lg:max-w-[47%]">
        <div class="order-1 pt-5 lg:pt-0"><AudienceSwitch /></div>

        <h1 class="order-2 mt-4 max-[374px]:!text-[1.75rem] lg:mt-[min(1.75rem,2.5svh)] lg:!text-[clamp(2.5rem,min(4vw,6.6svh),4rem)]">{{ words.title }}</h1>
        <p class="lead order-7 mt-6 pb-10 text-soft lg:mt-[min(1.25rem,2svh)] lg:pb-0">{{ words.lead }}</p>

        <div class="gap order-3 h-[190px] sm:h-[250px] lg:hidden" aria-hidden="true" />

        <div class="order-4 mt-1 lg:mt-[min(1.5rem,2.5svh)] lg:max-w-[34rem]">
          <p class="text-xl font-semibold leading-snug sm:text-2xl"><template v-for="(w, i) in readout" :key="i"><span v-if="i % 2" class="text-loss tabular-nums">{{ w }}</span><template v-else>{{ w }}</template></template></p>
          <p class="sr-only" aria-live="polite">{{ spoken }}</p>
          <div class="mt-2 sm:mt-3" @pointerdown="touched = true" @input="touched = true">
            <RangeField v-if="audience === 'trader'" v-model="risk" :label="ui.hero.trader.slider" :min="0.5" :max="10" :step="0.1" :shown="`${risk.toFixed(1)}%`" />
            <RangeField v-else v-model="weekly" :label="ui.hero.business.slider" :min="0" :max="32" :step="1" :shown="fill(ui.hero.business.hours, { n: weekly })" />
          </div>
        </div>

        <div class="order-5 mt-2 flex sm:mt-4 flex-wrap items-center gap-x-7 gap-y-3">
          <a :href="audience === 'trader' ? '#calculator' : '#assistant'" class="btn-go w-full sm:w-auto">{{ words.main }}</a>
          <NuxtLink to="/contact" class="link hidden min-h-[2.75rem] items-center sm:inline-flex">{{ copy.nav.book }}</NuxtLink>
        </div>
        <p class="order-6 mt-4 text-[0.9375rem] leading-snug text-soft lg:max-w-md">{{ ui.hero[audience].note }}</p>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { copy, fill } from '~/data/copy'
import { ui } from '~/data/copy-ui'
import { account } from '~/lib/simulate'
import { useAudience, useRisk, useWeeklyHours } from '~/composables/useLead'

const audience = useAudience()
const words = computed(() => copy.home[audience.value])
const risk = useRisk(), weekly = useWeeklyHours()
const touched = ref(false)

const result = computed(() => account(risk.value))
const numbers = computed<Record<string, string>>(() => ({ n: String(result.value.losers), fall: `${Math.round(result.value.fall * 100)}%`, hours: (weekly.value * 50).toLocaleString('en-IN') }))
// Every second piece is a number that moves with the slider.
const readout = computed(() => ui.hero[audience.value].readout.split(/\{(\w+)\}/).map((w, i) => (i % 2 ? numbers.value[w] : w)))

const spoken = ref('')
let wait: ReturnType<typeof setTimeout> | undefined, hush: ReturnType<typeof setTimeout> | undefined
watch(readout, (r) => { clearTimeout(hush); hush = setTimeout(() => { spoken.value = r.join('') }, 400) })

// One nudge of the slider, far enough to turn the win into a loss. Stops the moment they touch it.
let raf = 0
onMounted(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const from = risk.value
  wait = setTimeout(() => {
    const start = performance.now()
    const tick = (now: number) => {
      const q = Math.min(1, (now - start) / 4200)
      if (touched.value || audience.value !== 'trader') return
      risk.value = Math.round((from + Math.sin(q * Math.PI) ** 2 * 5.5) * 10) / 10
      if (q < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
  }, 2600)
})
onBeforeUnmount(() => { cancelAnimationFrame(raf); clearTimeout(wait); clearTimeout(hush) })
const stageBox = ref<HTMLElement>()
// On phones the object sits between the headline and the slider, wherever they land.
const place = () => {
  const gap = stageBox.value?.parentElement?.querySelector<HTMLElement>('.gap')
  if (stageBox.value && gap) stageBox.value.style.setProperty('--top', `${gap.offsetTop}px`)
}
let size: ResizeObserver | undefined
onMounted(() => { place(); size = new ResizeObserver(place); size.observe(stageBox.value!.parentElement!) })
onBeforeUnmount(() => size?.disconnect())
</script>

<style scoped>
.hero { background-image: radial-gradient(60% 70% at 74% 48%, #fff 0%, rgb(255 255 255 / 0) 70%); }
.stage { position: absolute; left: 0; right: 0; top: var(--top, 230px); height: 190px; }
@media (min-width: 640px) { .stage { height: 250px; } }
@media (min-width: 1024px) { .stage { inset: 0; height: auto; } }
</style>
