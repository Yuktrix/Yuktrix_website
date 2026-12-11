<template>
  <canvas ref="el" class="block h-full w-full" role="img" />
</template>

<script setup lang="ts">
import type { Abacus } from '~/lib/hero/abacus'

const props = defineProps<{ lost: number }>()
const el = ref<HTMLCanvasElement>()
let abacus: Abacus | undefined
let gone = false

onMounted(async () => {
  try {
    const { Abacus } = await import('~/lib/hero/abacus')
    if (gone || !el.value) return
    abacus = new Abacus(el.value, matchMedia('(prefers-reduced-motion: reduce)').matches)
    abacus.set(props.lost)
  } catch {
    // No WebGL: the numbers beside it say the same thing.
  }
})
watch(() => props.lost, (n) => abacus?.set(n))
onBeforeUnmount(() => { gone = true; abacus?.destroy(); abacus = undefined })
</script>
