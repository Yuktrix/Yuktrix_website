<template>
  <div>
    <HomeHero />

    <section v-if="!trader" id="assistant" class="screen max-lg:py-16">
      <div class="wrap flex flex-col">
        <OwnerDesk class="lg:flex-1" />
        <p class="mt-4 lg:mt-1"><NuxtLink to="/assistant" class="link inline-flex min-h-[2.75rem] items-center">{{ owner.page.all }}</NuxtLink></p>
      </div>
    </section>

    <section id="calculator" class="screen max-lg:py-16">
      <div class="wrap flex flex-col">
        <h2 class="order-1">{{ trader ? t.stress.title : t.stress.titleBusiness }}</h2>
        <p class="lead order-2 mt-4 text-soft lg:!max-w-none lg:mt-2">{{ trader ? t.stress.lead : t.stress.leadBusiness }}</p>
        <StressTest class="order-3 mt-8 lg:mt-[min(1.5rem,2svh)] lg:flex-1" />
        <p v-if="trader" class="order-4 mt-4 flex lg:mt-2 flex-wrap gap-x-8"><NuxtLink to="/tools" class="link inline-flex min-h-[2.75rem] items-center">{{ copy.stressTest.moreTools }}</NuxtLink><NuxtLink to="/strategies" class="link inline-flex min-h-[2.75rem] items-center">{{ copy.stressTest.lessons }}</NuxtLink></p>
      </div>
    </section>

    <HomeChapters />

    <section class="screen max-lg:py-16">
      <div class="wrap">
        <DemoStudio class="lg:h-full" />
      </div>
    </section>

    <section class="section bg-sandal">
      <div class="wrap grid gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2>{{ t.about.title }}</h2>
          <p class="lead mt-5">{{ t.about.body }}</p>
          <p class="mt-3 text-soft">{{ ui.trust.disclaimer }}</p>
          <NuxtLink to="/about" class="link mt-5 inline-flex min-h-[2.75rem] items-center">{{ t.about.link }}</NuxtLink>
          <dl class="mt-6">
            <div v-for="p in (trader ? t.about.points : t.about.pointsBusiness)" :key="p.title" class="border-t border-ink/15 py-4">
              <dt class="text-lg font-semibold">{{ p.title }}</dt>
              <dd class="text-soft">{{ p.body }}</dd>
            </div>
          </dl>
        </div>
        <div>
          <h3 class="mb-5 text-2xl">{{ ui.trust.faqTitle }}</h3>
          <FaqList :items="faqs" open-first />
          <NuxtLink to="/faq" class="link mt-5 inline-flex min-h-[2.75rem] items-center">{{ ui.trust.allFaqs }}</NuxtLink>
        </div>
      </div>
    </section>

    <section class="section overflow-hidden bg-tint">
      <div class="wrap">
        <div class="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <div>
            <h2 class="max-w-2xl">{{ t.work.title }}</h2>
            <p class="lead mt-4 text-soft">{{ t.work.lead }}</p>
          </div>
          <NuxtLink to="/projects" class="btn-line">{{ fill(t.work.all, { n: projects.length }) }}</NuxtLink>
        </div>
        <div class="-mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-x-6 sm:gap-y-12 sm:overflow-visible sm:px-0 lg:grid-cols-3">
          <ProjectCard v-for="p in picks" :key="p.slug" :project="p" on-tint class="w-[78vw] shrink-0 snap-start sm:w-auto" />
        </div>
      </div>
    </section>

    <LeadSection source="Homepage" />
  </div>
</template>

<script setup lang="ts">
import { copy, fill } from '~/data/copy'
import { ui } from '~/data/copy-ui'
import { owner } from '~/data/businesses'
import { projects } from '~/data/projects'
import { useAudience } from '~/composables/useLead'
import { useSeo } from '~/composables/useSeo'
import DemoStudio from '~/components/demos/DemoStudio.vue'
import OwnerDesk from '~/components/owner/OwnerDesk.vue'
import HomeChapters from '~/components/home/HomeChapters.vue'
import HomeHero from '~/components/home/HomeHero.vue'

const t = copy.home
useSeo({ ...t.seo, path: '/' })

const audience = useAudience()
const trader = computed(() => audience.value === 'trader')

const picks = computed(() => (trader.value
  ? ['yuktrix-trading-os', 'honest-backtester', 'option-move-analyser', 'losing-trade-filter', 'market-mood-dashboard', 'strategy-autopilot']
  : ['reorder-agent', 'cash-warning', 'morning-brief', 'owners-dashboard', 'leak-finder', 'erp-that-fits']
).map((slug) => projects.find((p) => p.slug === slug)!))
const faqs = computed(() => (trader.value ? [1, 2, 6, 7] : [13, 9, 4, 11]).map((i) => copy.faq.items[i]!))
</script>
