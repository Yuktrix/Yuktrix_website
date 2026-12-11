<template>
  <label class="block">
    <span class="flex items-baseline justify-between gap-4">
      <span class="font-medium">{{ label }}</span>
      <span class="shrink-0 text-xl font-semibold tabular-nums">{{ shown }}</span>
    </span>
    <input v-model.number="model" type="range" :min="min" :max="max" :step="step" :style="{ '--fill': `${((model - min) / (max - min)) * 100}%` }" :aria-valuetext="shown">
  </label>
</template>

<script setup lang="ts">
defineProps<{ label: string; min: number; max: number; step: number; shown: string }>()
const model = defineModel<number>({ required: true })
</script>
