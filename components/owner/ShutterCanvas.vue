<template>
  <canvas ref="el" class="block h-full w-full" role="img" />
</template>

<script setup lang="ts">
import type { Parcel, Shutter } from '~/lib/hero/shutter'

const props = defineProps<{ limit: number; parcels: Parcel[]; none: string }>()
const el = ref<HTMLCanvasElement>()
let shutter: Shutter | undefined
let gone = false
const set = () => shutter?.set(props.limit, props.parcels, props.none)

onMounted(async () => {
  try {
    const { Shutter } = await import('~/lib/hero/shutter')
    if (gone || !el.value) return
    shutter = new Shutter(el.value, matchMedia('(prefers-reduced-motion: reduce)').matches)
    set()
  } catch {
    // No WebGL: the list beside it says the same thing.
  }
})
watch(() => [props.limit, props.parcels], set)
onBeforeUnmount(() => { gone = true; shutter?.destroy(); shutter = undefined })
</script>
