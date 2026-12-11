<template>
  <section class="relative overflow-hidden bg-tint">
    <div class="hero-glow absolute inset-0" aria-hidden="true" />
    <div v-if="shape" class="relative h-[240px] lg:absolute lg:inset-0 lg:h-auto" aria-hidden="true">
      <VoxelCanvas :shape="shape" :wide="[0.24, 0.02, 0.82]" :narrow="[0, 0.02, 0.95]" />
    </div>
    <div class="wrap relative flex flex-col justify-center" :class="shape ? 'pb-14 pt-4 lg:min-h-[34rem] lg:py-16' : 'py-14'">
      <div :class="shape ? 'lg:max-w-[52%]' : 'max-w-3xl'">
        <NuxtLink v-if="back" :to="back.to" class="link mb-5 inline-flex min-h-[2.75rem] items-center">{{ back.label }}</NuxtLink>
        <p v-if="kicker" class="mb-4 flex flex-wrap items-center gap-3 text-lg font-semibold text-iris">{{ kicker }}<span v-if="badge" class="rounded-full border border-edge bg-page px-2.5 py-1 text-sm leading-none text-ink">{{ badge }}</span></p>
        <h1>{{ title }}</h1>
        <p v-if="lead" class="lead mt-6 text-soft">{{ lead }}</p>
        <div class="mt-8 empty:hidden"><slot /></div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { ShapeName } from '~/lib/voxels/shapes'

defineProps<{ title: string; lead?: string; kicker?: string; badge?: string; shape?: ShapeName; back?: { to: string; label: string } }>()
</script>

<style scoped>
.hero-glow { background: radial-gradient(60% 80% at 76% 48%, #fff 0%, rgb(255 255 255 / 0) 70%); }
</style>
