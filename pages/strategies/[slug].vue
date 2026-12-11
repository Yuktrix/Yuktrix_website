<template>
  <div>
    <section class="bg-tint pb-12">
      <div class="wrap pt-4 sm:pt-6">
        <NuxtLink to="/strategies" class="link inline-flex min-h-[2.75rem] items-center">{{ t.all }}</NuxtLink>
        <h1 class="mt-1 !text-[clamp(1.9rem,1.3rem+2.4vw,3.4rem)]">{{ lesson.name }}</h1>
        <p class="lead mt-3 !max-w-[70ch] text-soft">{{ lesson.idea }}</p>
        <LessonPlayer :lesson="lesson" class="mt-4 lg:mt-2" />
      </div>
    </section>

    <section class="py-14 sm:py-20">
      <div class="wrap grid gap-10 lg:grid-cols-2 lg:gap-16">
        <p class="text-2xl font-semibold leading-snug sm:text-3xl">{{ lesson.analogy }}</p>
        <div><h2 class="!text-2xl">{{ t.truthTitle }}</h2><p class="mt-3">{{ lesson.why }}</p><p class="mt-3 text-soft">{{ lesson.evidence }}</p><p class="mt-3 text-soft">{{ t.alsoCalled }}: {{ lesson.alsoCalled }}.</p></div>
      </div>
    </section>

    <section v-if="!member" class="bg-tint py-14 sm:py-20"><div class="wrap max-w-3xl"><h2 class="!text-3xl">{{ t.lockedTitle }}</h2><Ticks :items="t.locked" class="mt-5" /></div></section>
    <template v-else>
      <section id="plan" class="pb-16 sm:pb-20">
        <div class="wrap lg:grid lg:grid-cols-[7fr_5fr] lg:gap-16">
          <div>
            <h2>{{ t.planTitle }}</h2>
            <p class="mt-3 text-soft">{{ t.planNote }}</p>
            <div class="mt-7 lg:hidden"><div class="rounded-panel bg-tint p-4"><StrategyFlat :view="last" :label="lesson.name" /></div></div>
            <dl class="mt-7">
              <div v-for="r in rows" :key="r.label" class="grid gap-x-6 gap-y-1 border-t border-line py-4 sm:grid-cols-[9rem_1fr]">
                <dt class="font-semibold" :class="r.bad && 'text-loss'">{{ r.label }}</dt>
                <dd><ul v-if="Array.isArray(r.value)" class="grid gap-2"><li v-for="x in r.value" :key="x" class="flex gap-3"><span class="mt-[0.7em] h-1.5 w-1.5 shrink-0 rounded-full bg-iris" aria-hidden="true" />{{ x }}</li></ul><template v-else>{{ r.value }}</template></dd>
              </div>
            </dl>
          </div>
          <div class="hidden lg:block"><div class="sticky top-28 rounded-panel bg-tint p-6"><StrategyFlat :view="last" :label="lesson.name" :height="420" /></div></div>
        </div>
      </section>
      <section class="bg-sandal py-14 sm:py-20">
        <div class="wrap grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div><h2 class="!text-2xl sm:!text-3xl">{{ t.losesTitle }}</h2><ul class="mt-4"><li v-for="x in lesson.fails" :key="x" class="border-t border-edge/40 py-4">{{ x }}</li></ul></div>
          <QuizCard :quiz="lesson.quiz" />
        </div>
      </section>
      <HardPart :lesson="lesson" />
    </template>

    <section class="py-12 sm:py-16">
      <div class="wrap">
        <NuxtLink :to="`/strategies/${next.slug}`" class="group flex items-center gap-6">
          <span class="block h-[72px] w-[120px] shrink-0 sm:h-[110px] sm:w-[184px]"><StrategyFlat :view="nextView" :width="120" :height="72" :pad="7" :tell="next.tell" aria-hidden="true" /></span>
          <span><span class="block text-soft">{{ t.nextLesson }}</span><span class="block text-2xl font-semibold transition-colors group-hover:text-iris sm:text-4xl">{{ next.name }}</span><span class="mt-1 block text-soft">{{ next.short }}</span></span>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import HardPart from '~/components/strategy/HardPart.vue'
import LessonPlayer from '~/components/strategy/LessonPlayer.vue'
import QuizCard from '~/components/strategy/QuizCard.vue'
import StrategyFlat from '~/components/strategy/StrategyFlat.vue'
import { cards, loadLesson, strategyCopy as t } from '~/data/strategies'
import { useMember } from '~/composables/useMember'
import { useSeo } from '~/composables/useSeo'
import { viewOf, type View } from '~/lib/strategy/types'

const slug = String(useRoute().params.slug)
const { member } = useMember()
const found = await loadLesson(slug)
if (!found) throw createError({ statusCode: 404, fatal: true })
const lesson = found
useSeo({ ...lesson.seo, path: `/strategies/${slug}` })
useHead({ script: [{ type: 'application/ld+json', innerHTML: JSON.stringify({ '@context': 'https://schema.org', '@type': 'LearningResource', name: lesson.name, description: lesson.seo.description, isAccessibleForFree: true, educationalLevel: 'Beginner', provider: { '@type': 'Organization', name: 'Yuktrix' } }) }] })
const last = computed(() => { const v = viewOf(lesson, lesson.steps.length - 1); return { ...v, marks: [...v.old, ...v.marks], old: [] } })
const p = lesson.plan
const rows = [
  { label: t.plan.window, value: p.window }, { label: t.plan.chart, value: p.chart }, { label: t.plan.setup, value: p.setup }, { label: t.plan.entry, value: p.entry }, { label: t.plan.buy, value: p.buy },
  { label: t.plan.stop, value: p.stop, bad: true }, { label: t.plan.target, value: p.target }, { label: t.plan.timeExit, value: p.timeExit }, { label: t.plan.skip, value: p.skip },
] as { label: string; value: string | string[]; bad?: boolean }[]
const at = cards.findIndex((c) => c.slug === slug), next = cards[(at + 1) % cards.length]!
const nextView: View = { id: next.slug, candles: next.candles, lines: [], upto: next.candles.length, marks: [], old: [] }
</script>
