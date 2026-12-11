<template>
  <div>
    <div class="lg:grid lg:grid-cols-[46%_54%]">
      <section class="bg-tint lg:sticky lg:top-[4.75rem] lg:flex lg:h-[calc(100svh-4.75rem)] lg:flex-col" data-hide-bar>
        <div class="wrap pt-6 lg:max-w-none lg:pb-2 lg:pl-[var(--gutter)] lg:pt-12">
          <h1 class="lg:!text-[clamp(2rem,3.1vw,3.2rem)]">{{ t.title }}</h1>
          <p class="lead mt-4 text-soft">{{ t.lead }}</p>
        </div>
        <div class="h-[17rem] lg:h-auto lg:min-h-[15rem] lg:flex-1"><StrategyStage :view="view" /></div>
        <div class="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-2 pb-7 lg:max-w-none lg:pb-9 lg:pl-[var(--gutter)]">
          <NuxtLink :to="`/strategies/${shown.slug}`" class="link inline-flex min-h-[2.75rem] items-center">{{ shown.name }}: {{ t.openLesson }}</NuxtLink>
          <button type="button" class="btn-line max-sm:w-full" @click="another">{{ t.another }}</button>
        </div>
      </section>

      <section class="wrap py-12 lg:max-w-none lg:px-12 lg:py-16 lg:pr-[var(--gutter)]">
        <p class="mb-10 rounded-2xl bg-sandal px-5 py-4">{{ t.drawings }}</p>
        <div v-for="g in groups" :key="g.id" class="mb-14 last:mb-0">
          <h2 class="!text-3xl">{{ g.name }}</h2>
          <p class="mt-2 text-soft">{{ g.line }}</p>
          <ul class="mt-5 border-t border-line">
            <li v-for="c in cards.filter((x) => x.group === g.id)" :key="c.slug" class="border-b border-line">
              <NuxtLink :to="`/strategies/${c.slug}`" class="group flex min-h-[5.5rem] items-center gap-4 py-3 sm:gap-6" @mouseenter="soon(c)" @mouseleave="cancel" @focus="pick(c)">
                <span class="block h-[58px] w-24 shrink-0 rounded-xl transition-colors sm:h-[86px] sm:w-36" :class="shown.slug === c.slug ? 'bg-tint' : ''"><StrategyFlat :view="viewFor(c)" :width="120" :height="72" :pad="7" :tell="c.tell" aria-hidden="true" /></span>
                <span class="min-w-0"><span class="block text-xl font-semibold transition-colors group-hover:text-iris sm:text-2xl">{{ c.name }}<span v-if="done.has(c.slug)" class="ml-3 text-base text-good">{{ t.done }}</span></span><span class="mt-0.5 block text-soft">{{ c.short }}</span></span>
              </NuxtLink>
            </li>
          </ul>
        </div>
      </section>
    </div>

    <section class="on-dark section">
      <div class="wrap grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2>{{ t.truth.title }}</h2>
          <p class="mt-4 text-soft">{{ t.truth.source }} <a :href="t.truth.url" target="_blank" rel="noopener" class="link">{{ t.truth.link }}</a></p>
          <p class="lead mt-6">{{ t.truth.body }}</p>
          <a href="#start" class="btn-go mt-8">{{ t.truth.button }}</a>
        </div>
        <div class="h-60 max-sm:-mx-5 sm:h-96"><RiskAbacus :lost="88" :aria-label="t.truth.chart" /></div>
      </div>
    </section>

    <section class="section bg-sandal !py-16">
      <div class="wrap">
        <h2>{{ t.indicesTitle }}</h2>
        <p class="lead mt-3 text-soft">{{ t.indicesLead }}</p>
        <ul class="mt-8 border-t border-edge/40">
          <li v-for="i in indices" :key="i.id" class="grid gap-x-8 gap-y-1 border-b border-edge/40 py-5 lg:grid-cols-[11rem_16rem_7rem_1fr] lg:items-baseline">
            <span class="text-xl font-semibold">{{ i.name }}</span><span>{{ i.expiry }}</span><span class="tabular-nums">Lot of {{ i.lot }}</span><span class="text-soft">{{ i.character }}</span>
          </li>
        </ul>
        <p class="mt-4 text-[0.9375rem] text-soft">Checked on 11 December 2026.</p>
      </div>
    </section>
    <LeadSection source="Strategy library" preset="Automate my trading" />
  </div>
</template>

<script setup lang="ts">
import StrategyFlat from '~/components/strategy/StrategyFlat.vue'
import StrategyStage from '~/components/strategy/StrategyStage.vue'
import { cards, groups, strategyCopy as t } from '~/data/strategies'
import indices from '~/data/strategies/indices.json'
import { useSeo } from '~/composables/useSeo'
import type { Card, View } from '~/lib/strategy/types'

useSeo({ ...t.seo, path: '/strategies' })
const views = new Map<string, View>()
const viewFor = (c: Card) => {
  if (!views.has(c.slug)) views.set(c.slug, { id: c.slug, candles: c.candles, lines: [], upto: c.candles.length, marks: [], old: [] })
  return views.get(c.slug)!
}
const shown = shallowRef<Card>(cards.find((c) => c.slug === 'fair-value-gap') ?? cards[0]!)
const view = computed(() => viewFor(shown.value))
const pick = (c: Card) => { shown.value = c }
let wait: ReturnType<typeof setTimeout> | undefined
const soon = (c: Card) => { clearTimeout(wait); wait = setTimeout(() => pick(c), 120) }
const cancel = () => clearTimeout(wait)
const another = () => pick(cards[(cards.indexOf(shown.value) + 1) % cards.length]!)
const done = ref(new Set<string>())
onMounted(() => { try { done.value = new Set(JSON.parse(localStorage.getItem('yuktrix-lessons') || '[]')) } catch { /* none */ } })
onBeforeUnmount(cancel)
</script>
