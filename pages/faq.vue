<template>
  <div>
    <ShapeHero :title="t.title" />
    <section class="section"><div class="wrap"><FaqList :items="t.items" open-first /></div></section>
    <LeadSection source="Questions" />
  </div>
</template>

<script setup lang="ts">
import { copy } from '~/data/copy'
import { useSeo } from '~/composables/useSeo'

const t = copy.faq
useSeo({ ...t.seo, path: '/faq' })
useHead({
  script: [{
    type: 'application/ld+json',
    innerHTML: JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: t.items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }),
  }],
})
</script>
