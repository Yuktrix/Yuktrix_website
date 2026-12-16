<template>
  <div>
    <ShapeHero :title="owner.title" :lead="owner.lead" :kicker="owner.nav" shape="network">
      <div class="flex flex-wrap items-center gap-x-7 gap-y-3">
        <a href="#try" class="btn-go">{{ owner.try }}</a>
        <a href="#start" class="link inline-flex min-h-[2.75rem] items-center">{{ copy.nav.book }}</a>
      </div>
    </ShapeHero>

    <section id="try" class="screen max-lg:py-16"><div class="wrap flex flex-col"><OwnerDesk class="lg:flex-1" /></div></section>

    <section class="screen bg-tint max-lg:py-16"><div class="wrap flex flex-col justify-center"><AskPanel /></div></section>

    <section class="section">
      <div class="wrap grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div>
          <h2>{{ owner.sees.title }}</h2>
          <p class="lead mt-5 text-soft">{{ owner.sees.lead }}</p>
        </div>
        <dl class="grid gap-x-10 border-t border-line sm:grid-cols-2">
          <div v-for="s in owner.sees.items" :key="s.name" class="border-b border-line py-5">
            <dt class="text-lg font-semibold">{{ s.name }}</dt>
            <dd class="text-soft">{{ s.body }}</dd>
          </div>
        </dl>
      </div>
    </section>

    <section class="section bg-sandal">
      <div class="wrap">
        <h2>{{ owner.trust.title }}</h2>
        <div class="mt-10 grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
          <ol>
            <li v-for="(s, i) in owner.trust.steps" :key="s.title" class="grid grid-cols-[2.75rem_1fr] border-t border-ink/15 py-5">
              <span class="text-xl font-semibold text-iris">{{ i + 1 }}</span>
              <span><span class="block text-xl font-semibold">{{ s.title }}</span><span class="mt-1 block max-w-[58ch] text-lg text-soft">{{ s.body }}</span></span>
            </li>
          </ol>
          <div class="on-dark self-start rounded-panel p-7 sm:p-10">
            <h3 class="text-2xl">{{ owner.trust.always.title }}</h3>
            <Ticks :items="owner.trust.always.points" class="mt-6" />
          </div>
        </div>
      </div>
    </section>

    <section id="businesses" class="section">
      <div class="wrap">
        <h2>{{ owner.list.title }}</h2>
        <p class="lead mt-4 text-soft">{{ owner.list.lead }}</p>
        <BusinessList class="mt-9" />
      </div>
    </section>

    <section class="section bg-tint">
      <div class="wrap grid gap-8 lg:grid-cols-[1fr_2fr]">
        <h2>{{ copy.services.faqs }}</h2>
        <FaqList :items="owner.faqs" open-first />
      </div>
    </section>

    <LeadSection :source="owner.nav" :preset="owner.nav" />
  </div>
</template>

<script setup lang="ts">
import { owner } from '~/data/businesses'
import { copy } from '~/data/copy'
import AskPanel from '~/components/owner/AskPanel.vue'
import BusinessList from '~/components/owner/BusinessList.vue'
import OwnerDesk from '~/components/owner/OwnerDesk.vue'
import { useSeo } from '~/composables/useSeo'

useSeo({ ...owner.seo, path: '/assistant' })
useHead({ script: [{ type: 'application/ld+json', innerHTML: JSON.stringify({ '@context': 'https://schema.org', '@type': 'Service', name: 'AI assistant for business owners', description: owner.seo.description, areaServed: 'IN', provider: { '@type': 'Organization', name: 'Yuktrix' } }) }] })
</script>
