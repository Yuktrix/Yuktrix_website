<template>
  <div>
    <ShapeHero :title="t.title" :lead="t.lead" shape="candles"><NuxtLink to="/tools/trading-journal" class="btn-go">{{ t.start }}</NuxtLink><p class="mt-4 text-soft">{{ t.signIn.note }}</p></ShapeHero>
    <section class="section">
      <div class="wrap grid gap-14">
        <div v-for="g in groups" :key="g.title" class="grid gap-6 lg:grid-cols-[1fr_2fr] lg:gap-12">
          <h2 class="!text-3xl">{{ g.title }}</h2>
          <ul class="border-t border-line">
            <li v-for="x in g.tools" :key="x.slug" class="border-b border-line">
              <NuxtLink :to="`/tools/${x.slug}`" class="group flex items-center justify-between gap-6 py-5">
                <span><span class="block text-xl font-semibold transition-colors group-hover:text-iris sm:text-2xl">{{ x.name }}</span><span class="mt-1 block text-soft">{{ x.short }}</span></span>
                <svg width="26" height="26" viewBox="0 0 18 18" fill="none" class="shrink-0 text-iris transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true"><path d="M3 9h12m-5-5 5 5-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>
              </NuxtLink>
            </li>
          </ul>
        </div>
      </div>
    </section>
    <section class="section bg-sandal !py-16">
      <div class="wrap grid gap-5 lg:grid-cols-[1fr_2fr] lg:gap-12"><h2 class="!text-3xl">{{ t.honest }}</h2><p class="lead">{{ t.honestBody }}</p></div>
    </section>
    <LeadSection source="Free tools" />
  </div>
</template>

<script setup lang="ts">
import { toolCopy as t, tools } from '~/data/tools'
import { useSeo } from '~/composables/useSeo'

useSeo({ ...t.seo, path: '/tools' })
const groups = (['before', 'click', 'after', 'business'] as const).map((w) => ({ title: t.groups[w], tools: tools.filter((x) => x.when === w) }))
</script>
