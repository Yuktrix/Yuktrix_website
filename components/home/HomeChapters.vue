<template>
  <section ref="root" class="on-dark relative">
    <div class="fade sticky top-0 z-10 h-[40svh] bg-page lg:h-svh lg:bg-transparent">
      <VoxelCanvas :key="audience" :shape="scenes[0]!.shape" dark driven :wide="[0.2, 0, 0.74]" :narrow="[0, 0.04, 0.92]" @ready="ready" />
      <div class="absolute right-4 top-1/2 hidden -translate-y-1/2 flex-col lg:flex">
        <button v-for="(s, i) in scenes" :key="s.title" type="button" class="grid h-11 w-11 place-items-center" :aria-label="s.title" @click="jump(i)">
          <span class="h-2.5 rounded-full transition-all" :class="i === current ? 'w-2.5 bg-ink' : 'w-2.5 bg-edge/60'" />
        </button>
      </div>
    </div>

    <div class="pointer-events-none relative lg:z-20 lg:-mt-[100svh]">
      <article v-for="(s, i) in scenes" :key="s.title" :ref="(el) => { blocks[i] = el as HTMLElement }" class="wrap flex min-h-[62svh] items-start py-8 lg:min-h-svh lg:items-center lg:py-24">
        <div class="pointer-events-auto lg:max-w-[44%]">
          <h2>{{ s.title }}</h2>
          <p class="lead mt-5 text-soft">{{ s.body }}</p>
          <ul class="mt-7 max-w-md border-t border-line">
            <li v-for="v in s.links" :key="v.slug" class="border-b border-line">
              <NuxtLink :to="`/services/${v.slug}`" class="group flex min-h-[3.25rem] items-center justify-between gap-4 font-semibold transition-colors hover:text-iris">
                {{ v.name }}<svg width="18" height="18" viewBox="0 0 18 18" fill="none" class="shrink-0 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true"><path d="M3 9h12m-5-5 5 5-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
              </NuxtLink>
            </li>
          </ul>
          <button v-if="i === scenes.length - 1" type="button" class="link mt-8 min-h-[2.75rem] text-left" @click="swap">{{ ui.otherSide[audience] }}</button>
        </div>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
import { copy } from '~/data/copy'
import { ui } from '~/data/copy-ui'
import { findService } from '~/data/services'
import type { ShapeName } from '~/lib/voxels/shapes'
import type { VoxelStage } from '~/lib/voxels/stage'
import { useAudience } from '~/composables/useLead'

const audience = useAudience()
const c = copy.home.chapters
const shapes: Record<'trader' | 'business', ShapeName[]> = {
  trader: ['surface', 'candles', 'slabs'],
  business: ['network', 'towers', 'block'],
}
const scenes = computed(() => (audience.value === 'trader' ? [c[0]!, c[1]!, ui.traderChapter] : c.slice(2)).map((s, i) => ({
  ...s, shape: shapes[audience.value][i]!,
  links: s.services.map((slug) => findService(slug)!),
})))

const root = ref<HTMLElement>()
const blocks: (HTMLElement | null)[] = []
const current = ref(0)
let stage: VoxelStage | undefined

const onScroll = () => {
  const vh = innerHeight
  let p = 0
  for (let i = 1; i < scenes.value.length; i++) {
    const top = blocks[i]?.querySelector('h2')?.getBoundingClientRect().top ?? vh
    p += Math.min(1, Math.max(0, (vh - top) / (vh * 0.38)))
  }
  current.value = Math.round(p)
  const a = Math.min(scenes.value.length - 2, Math.floor(p))
  stage?.blend(scenes.value[a]!.shape, scenes.value[a + 1]!.shape, p - a)
}
const ready = (s: VoxelStage) => { stage = s; onScroll() }
const jump = (i: number) => blocks[i]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
const swap = () => {
  audience.value = audience.value === 'trader' ? 'business' : 'trader'
  nextTick(() => window.scrollTo({ top: 0, behavior: 'smooth' }))
}
onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
</script>

<style scoped>
/* Phones: text fades as it scrolls under the pinned object */
.fade::after { content: ''; position: absolute; inset-inline: 0; bottom: -32px; height: 32px; pointer-events: none; background: linear-gradient(#1c2260, #1c226000); }
@media (min-width: 1024px) { .fade::after { display: none; } }
</style>
