<template>
  <div>
    <ShapeHero :title="t.title" :lead="t.lead" />
    <section class="section">
      <div class="wrap grid gap-12 lg:grid-cols-[1fr_1fr_24rem]">
        <div v-for="g in groups" :key="g.label">
          <h2 class="!text-2xl">{{ g.label }}</h2>
          <ul class="mt-5 border-t border-line">
            <li v-for="s in g.items" :key="s.slug" class="border-b border-line">
              <NuxtLink :to="`/services/${s.slug}`" class="group block py-4" @mouseenter="now = s" @focus="now = s">
                <span class="block text-lg font-semibold underline-offset-4 group-hover:text-iris group-hover:underline">{{ s.name }}</span>
                <span class="block text-soft">{{ s.short }}</span>
              </NuxtLink>
            </li>
          </ul>
        </div>
        <div class="hidden lg:block">
          <div class="on-dark sticky top-28 overflow-hidden rounded-panel">
            <div class="h-96"><VoxelCanvas :shape="now.shape" dark /></div>
            <p class="px-7 pb-7 text-xl font-semibold leading-snug">{{ now.headline }}</p>
          </div>
        </div>
      </div>
    </section>
    <LeadSection source="Services" />
  </div>
</template>

<script setup lang="ts">
import { copy } from '~/data/copy'
import { services, software, trading } from '~/data/services'
import { useSeo } from '~/composables/useSeo'

const t = copy.services
useSeo({ ...t.seo, path: '/services' })
const groups = [{ label: copy.nav.trading, items: trading }, { label: copy.nav.software, items: software }]
const now = ref(services[0]!)
</script>
