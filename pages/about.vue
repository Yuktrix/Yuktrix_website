<template>
  <div>
    <ShapeHero :title="t.title" :lead="t.lead" shape="sphere" />
    <section class="section">
      <div class="wrap grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <h2>{{ t.storyTitle }}</h2>
        <div class="lead grid gap-5"><p v-for="p in t.story" :key="p">{{ p }}</p></div>
      </div>
    </section>
    <section class="section bg-sandal">
      <div class="wrap grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <div>
          <h2>{{ t.founderTitle }}</h2>
          <p class="mt-3 text-lg font-semibold">{{ t.founderRole }}</p>
        </div>
        <div>
          <p class="text-2xl font-medium leading-snug">{{ t.founder }}</p>
          <p class="mt-6 text-soft">{{ ui.trust.disclaimer }}</p>
        </div>
      </div>
    </section>
    <section class="section">
      <div class="wrap">
        <h2>{{ t.beliefsTitle }}</h2>
        <dl class="mt-8">
          <div v-for="p in copy.home.about.points" :key="p.title" class="grid gap-1 border-t border-line py-6 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
            <dt class="text-xl font-semibold">{{ p.title }}</dt>
            <dd class="lead text-soft">{{ p.body }}</dd>
          </div>
        </dl>
      </div>
    </section>
    <LeadSection source="About" />
  </div>
</template>

<script setup lang="ts">
import { copy } from '~/data/copy'
import { ui } from '~/data/copy-ui'
import { useSeo } from '~/composables/useSeo'

const t = copy.about
useSeo({ ...t.seo, path: '/about' })
</script>
