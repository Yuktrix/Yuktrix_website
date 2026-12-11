<template>
  <div>
    <section class="bg-tint">
      <div class="wrap py-10 sm:py-14">
        <NuxtLink to="/tools" class="link inline-flex min-h-[2.75rem] items-center">{{ t.back }}</NuxtLink>
        <h1 class="mt-3 max-w-4xl !text-[clamp(1.9rem,1.3rem+2.4vw,3.4rem)]">{{ tool.title }}</h1>
        <p class="lead mt-4 text-soft">{{ tool.lead }}</p>
      </div>
    </section>

    <section class="py-8 sm:py-14"><div class="wrap"><ToolGate :name="tool.name"><component :is="part" /></ToolGate></div></section>

    <section class="section !pt-8">
      <div class="wrap grid gap-14 lg:grid-cols-2 lg:gap-16">
        <div><h2 class="!text-3xl">{{ t.read }}</h2><Ticks :items="tool.read" class="mt-5" /></div>
        <div><h2 class="mb-5 !text-3xl">{{ t.faqs }}</h2><FaqList :items="tool.faqs" open-first /></div>
      </div>
    </section>

    <section class="section bg-tint !py-16">
      <div class="wrap">
        <h2 class="!text-3xl">{{ t.more }}</h2>
        <ul class="mt-7 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          <li v-for="x in others" :key="x.slug"><NuxtLink :to="`/tools/${x.slug}`" class="group block border-t border-edge/40 py-4"><span class="block text-lg font-semibold underline-offset-4 group-hover:underline">{{ x.name }}</span><span class="text-soft">{{ x.short }}</span></NuxtLink></li>
        </ul>
      </div>
    </section>
    <LeadSection :source="`Free tool: ${tool.name}`" />
  </div>
</template>

<script setup lang="ts">
import type { Component } from 'vue'
import StressTest from '~/components/StressTest.vue'
import BuyerCheck from '~/components/tools/BuyerCheck.vue'
import ChargesCheck from '~/components/tools/ChargesCheck.vue'
import Journal from '~/components/tools/Journal.vue'
import LotSize from '~/components/tools/LotSize.vue'
import PayoffCheck from '~/components/tools/PayoffCheck.vue'
import ToolGate from '~/components/tools/ToolGate.vue'
import SellerCheck from '~/components/tools/SellerCheck.vue'
import { findTool, toolCopy as t, tools } from '~/data/tools'
import { useAudience } from '~/composables/useLead'
import { useSeo } from '~/composables/useSeo'

const found = findTool(String(useRoute().params.slug))
if (!found) throw createError({ statusCode: 404, fatal: true })
const tool = found
const parts: Record<string, Component> = {
  'option-lot-size-calculator': LotSize, 'strategy-stress-test': StressTest, 'option-buyer-calculator': BuyerCheck, 'option-seller-calculator': SellerCheck,
  'option-payoff-calculator': PayoffCheck, 'option-charges-calculator': ChargesCheck, 'trading-journal': Journal, 'manual-work-calculator': StressTest,
}
const part = parts[tool.slug]!
useAudience().value = tool.when === 'business' ? 'business' : 'trader'
useSeo({ ...tool.seo, path: `/tools/${tool.slug}` })
useHead({
  script: [{ type: 'application/ld+json', innerHTML: JSON.stringify([
    { '@context': 'https://schema.org', '@type': 'WebApplication', name: tool.name, description: tool.seo.description, applicationCategory: 'FinanceApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: tool.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
  ]) }],
})
const others = tools.filter((x) => x !== tool && (x.when !== 'business' || tool.when === 'business')).slice(0, 6)
</script>
