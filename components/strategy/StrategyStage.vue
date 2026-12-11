<template>
  <div class="relative h-full w-full">
    <div v-if="!ready" class="absolute inset-0 grid place-items-center p-[6%]" :aria-hidden="ready"><div class="h-full w-full overflow-hidden rounded-[18px] border-[8px] border-white bg-[#1a1f63] shadow-float"><StrategyFlat :view="view" dark /></div></div>
    <canvas ref="el" class="absolute inset-0 h-full w-full transition-opacity duration-300" :class="ready ? 'opacity-100' : 'opacity-0'" aria-hidden="true" />
    <div ref="tags" class="tags pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true"><svg class="absolute inset-0 h-full w-full" /></div>
  </div>
</template>

<script setup lang="ts">
import StrategyFlat from '~/components/strategy/StrategyFlat.vue'
import type { CandleStage } from '~/lib/strategy/stage'
import type { View } from '~/lib/strategy/types'

const props = defineProps<{ view: View; quick?: boolean }>()
const emit = defineEmits<{ spare: [labels: string[]] }>()
const el = ref<HTMLCanvasElement>(), tags = ref<HTMLElement>(), ready = ref(false)
let stage: CandleStage | undefined, gone = false, near: IntersectionObserver | undefined

onMounted(() => {
  // three.js only downloads when the laptop is about to be seen.
  near = new IntersectionObserver(async ([e]) => {
    if (!e?.isIntersecting) return
    near?.disconnect()
    try {
      const { CandleStage } = await import('~/lib/strategy/stage')
      if (gone || !el.value) return
      stage = new CandleStage(el.value, tags.value ?? null, { still: matchMedia('(prefers-reduced-motion: reduce)').matches, onSpare: (l) => emit('spare', l) })
      stage.show(props.view)
      ready.value = true
    } catch { /* No WebGL: the flat chart stays, and teaches the same thing. */ }
  }, { rootMargin: '200px' })
  near.observe(el.value!)
})
watch(() => props.view, (v) => stage?.show(v, props.quick))
onBeforeUnmount(() => { gone = true; near?.disconnect(); stage?.destroy(); stage = undefined })
</script>

<style>
.tags .tag { position: absolute; left: 0; top: 0; color: #fff; font-weight: 600; font-size: 14px; line-height: 1.2; white-space: nowrap; opacity: 0; transition: opacity 0.2s; }
.tags .tag.in { opacity: 1; }
.tags .tag.bad { color: #ffb98f; }
.tags line { stroke: #c9d2ff; stroke-width: 1.5; opacity: 0.75; }
@media (max-width: 767px) { .tags .tag { font-size: 13px; } }
</style>
