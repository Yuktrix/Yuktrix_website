<template>
  <canvas ref="el" class="block h-full w-full transition-opacity duration-700" :class="ready ? 'opacity-100' : 'opacity-0'" aria-hidden="true" />
</template>

<script setup lang="ts">
import type { ShapeName } from '~/lib/voxels/shapes'
import type { StageOptions, VoxelStage } from '~/lib/voxels/stage'

const props = withDefaults(defineProps<{
  shape: ShapeName
  dark?: boolean
  wide?: StageOptions['wide']
  narrow?: StageOptions['narrow']
  /** Let the parent drive the shape (scroll); the prop only sets the first one. */
  driven?: boolean
}>(), { dark: false, driven: false, wide: undefined, narrow: undefined })
const emit = defineEmits<{ ready: [stage: VoxelStage] }>()

const el = ref<HTMLCanvasElement>()
const ready = ref(false)
let stage: VoxelStage | undefined
let gone = false

onMounted(async () => {
  try {
    // three.js is only downloaded in the browser, after the page is readable
    const { VoxelStage } = await import('~/lib/voxels/stage')
    if (gone || !el.value) return
    stage = new VoxelStage(el.value, {
      shape: props.shape,
      dark: props.dark ? 1 : 0,
      wide: props.wide,
      narrow: props.narrow,
      still: matchMedia('(prefers-reduced-motion: reduce)').matches,
    })
    ready.value = true
    emit('ready', stage)
  } catch {
    // No WebGL: the page reads fine without the object.
  }
})
watch(() => props.shape, (s) => { if (!props.driven) stage?.morph(s) })
watch(() => props.dark, (d) => stage?.setDark(d ? 1 : 0))
onBeforeUnmount(() => { gone = true; stage?.destroy(); stage = undefined })
</script>
