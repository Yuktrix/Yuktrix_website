<template>
  <section id="start" class="on-dark section">
    <div class="wrap grid gap-12 lg:grid-cols-2 lg:gap-16">
      <div class="order-2 lg:order-1">
        <div class="hidden lg:block">
          <component :is="heading">{{ title || t.title }}</component>
          <p class="lead mt-4 text-soft">{{ t.lead }}</p>
        </div>
        <p class="text-xl font-semibold lg:mt-12">{{ ui.process }}</p>
        <ol class="mt-5">
          <li v-for="(s, i) in copy.home.process.steps" :key="s.title" class="grid grid-cols-[2.75rem_1fr] border-t border-line py-4">
            <span class="text-xl font-semibold text-iris">{{ i + 1 }}</span>
            <span><span class="block font-semibold">{{ s.title }}</span><span class="text-soft">{{ s.body }}</span></span>
          </li>
        </ol>
      </div>
      <div class="order-1 lg:order-2">
        <div class="mb-7 lg:hidden">
          <component :is="heading">{{ title || t.title }}</component>
          <p class="lead mt-3 text-soft">{{ t.lead }}</p>
        </div>
        <LeadForm :source="source" :preset="preset" />
        <p class="mt-5 text-soft">
          <a v-if="whatsapp()" :href="whatsapp()" target="_blank" rel="noopener" class="link">{{ t.whatsapp }}</a>
          <a v-else :href="`mailto:${email}`" class="link">{{ fill(t.email, { email }) }}</a>
        </p>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { copy, fill } from '~/data/copy'
import { ui } from '~/data/copy-ui'
import { useWhatsapp } from '~/composables/useLead'

withDefaults(defineProps<{ source: string; preset?: string; title?: string; heading?: 'h1' | 'h2' }>(), { preset: undefined, title: '', heading: 'h2' })
const t = copy.form
const email = useRuntimeConfig().public.contactEmail
const whatsapp = useWhatsapp()
</script>
