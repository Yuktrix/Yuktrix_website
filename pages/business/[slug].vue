<template>
  <div>
    <ShapeHero :title="business.headline" :lead="business.lead" :kicker="business.name" :shape="business.shape">
      <div class="flex flex-wrap items-center gap-x-7 gap-y-3">
        <a href="#try" class="btn-go">{{ owner.try }}</a>
        <a href="#start" class="link inline-flex min-h-[2.75rem] items-center">{{ copy.nav.book }}</a>
      </div>
    </ShapeHero>

    <section id="try" class="screen max-lg:py-16"><div class="wrap flex flex-col"><OwnerDesk :fixed="business.slug" class="lg:flex-1" /></div></section>

    <section class="screen bg-tint max-lg:py-16"><div class="wrap flex flex-col justify-center"><AskPanel :fixed="business.slug" /></div></section>

    <section class="section">
      <div class="wrap">
        <div class="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <h2>{{ owner.page.first }}</h2>
          <NuxtLink to="/assistant" class="link inline-flex min-h-[2.75rem] items-center">{{ owner.page.all }}</NuxtLink>
        </div>
        <div class="mt-9 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3"><ProjectCard v-for="p in first" :key="p.slug" :project="p" /></div>
      </div>
    </section>

    <LeadSection :source="`Business: ${business.name}`" :preset="owner.nav" />

    <section class="section bg-sandal">
      <div class="wrap">
        <h2>{{ owner.page.others }}</h2>
        <BusinessList :except="business.slug" class="mt-8" />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { findBusiness, owner } from '~/data/businesses'
import { copy } from '~/data/copy'
import { findProject } from '~/data/projects'
import AskPanel from '~/components/owner/AskPanel.vue'
import BusinessList from '~/components/owner/BusinessList.vue'
import OwnerDesk from '~/components/owner/OwnerDesk.vue'
import { useSeo } from '~/composables/useSeo'

const found = findBusiness(String(useRoute().params.slug))
if (!found) throw createError({ statusCode: 404, fatal: true })
const business = found
useSeo({ title: `${business.seo.title} | Yuktrix`, description: business.seo.description, path: `/business/${business.slug}` })
useHead({ script: [{ type: 'application/ld+json', innerHTML: JSON.stringify({ '@context': 'https://schema.org', '@type': 'Service', name: business.seo.title, description: business.seo.description, audience: { '@type': 'BusinessAudience', name: business.name }, areaServed: 'IN', provider: { '@type': 'Organization', name: 'Yuktrix' } }) }] })
const first = business.projects.map((p) => findProject(p)!)
</script>
