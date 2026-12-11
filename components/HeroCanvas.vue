<template>
  <canvas ref="el" class="block h-full w-full transition-opacity duration-700" :class="ready ? 'opacity-100' : 'opacity-0'" aria-hidden="true" />
</template>

<script setup lang="ts">
import type { HeroMode, HeroScene } from '~/lib/hero/scene'
import type { Account } from '~/lib/simulate'

const props = defineProps<{ mode: HeroMode; account: Account; hours: number }>()
const el = ref<HTMLCanvasElement>(), ready = ref(false)
let scene: HeroScene | undefined
let gone = false

onMounted(async () => {
  try {
    // three.js is only downloaded in the browser, after the page is readable
    const { HeroScene } = await import('~/lib/hero/scene')
    if (gone || !el.value) return
    scene = new HeroScene(el.value, props.mode, matchMedia('(prefers-reduced-motion: reduce)').matches)
    scene.set({ ...props })
    ready.value = true
  } catch {
    // No WebGL: the page reads fine without the object.
  }
})
watch(() => ({ ...props }), (p) => scene?.set(p))
onBeforeUnmount(() => { gone = true; scene?.destroy(); scene = undefined })
</script>
