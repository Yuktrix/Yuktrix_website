<template>
  <div>
    <ShapeHero :title="service.headline" :lead="service.lead" :kicker="service.name" :shape="service.shape">
      <a href="#start" class="btn-go">{{ t.ask }}</a>
    </ShapeHero>

    <section class="section">
      <div class="wrap grid gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2>{{ t.gets }}</h2>
          <Ticks :items="service.gets" class="mt-6" />
        </div>
        <div class="on-dark self-start rounded-panel p-7 sm:p-10">
          <h2 class="!text-3xl">{{ t.first }}</h2>
          <p class="lead mt-5 text-soft">{{ service.first }}</p>
        </div>
      </div>
    </section>

    <section class="section bg-tint">
      <div class="wrap">
        <h2>{{ t.related }}</h2>
        <div class="mt-9 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3"><ProjectCard v-for="p in related" :key="p.slug" :project="p" on-tint /></div>
      </div>
    </section>

    <section class="section">
      <div class="wrap grid gap-8 lg:grid-cols-[1fr_2fr]">
        <h2>{{ t.faqs }}</h2>
        <FaqList :items="service.faqs" open-first />
      </div>
    </section>

    <LeadSection :source="`Service: ${service.name}`" :preset="service.name" />

    <nav class="bg-sandal py-12" :aria-label="t.next">
      <div class="wrap grid gap-6 sm:grid-cols-2">
        <NuxtLink v-for="(s, i) in around" :key="s.slug" :to="`/services/${s.slug}`" class="group block py-3" :class="i === 1 && 'sm:text-right'">
          <span class="block text-xl font-semibold underline-offset-4 group-hover:underline">{{ s.name }}</span>
          <span class="text-soft">{{ s.short }}</span>
        </NuxtLink>
      </div>
    </nav>
  </div>
</template>

<script setup lang="ts">
import { copy } from '~/data/copy'
import { findProject } from '~/data/projects'
import { findService, services } from '~/data/services'
import { useSeo } from '~/composables/useSeo'

const found = findService(String(useRoute().params.slug))
if (!found) throw createError({ statusCode: 404, fatal: true })
const service = found
const t = copy.services
useSeo({ title: `${service.seo.title} | Yuktrix`, description: service.seo.description, path: `/services/${service.slug}` })
useHead({
  script: [{ type: 'application/ld+json', innerHTML: JSON.stringify({ '@context': 'https://schema.org', '@type': 'Service', name: service.name, description: service.seo.description, areaServed: 'IN', provider: { '@type': 'Organization', name: 'Yuktrix' } }) }],
})
const related = service.projects.map((p) => findProject(p)!)
const at = services.indexOf(service), n = services.length
const around = [services[(at + n - 1) % n]!, services[(at + 1) % n]!]
</script>
