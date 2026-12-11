<template>
  <NuxtLink :to="`/projects/${project.slug}`" class="group flex h-full" :class="row ? 'gap-4 sm:flex-col sm:gap-0' : 'flex-col'">
    <span class="block overflow-hidden transition-colors" :class="[onTint ? 'bg-page' : 'bg-tint', row ? 'h-28 w-28 shrink-0 rounded-2xl sm:aspect-[4/3] sm:h-auto sm:w-full sm:rounded-panel' : 'aspect-[4/3] rounded-panel']">
      <img :src="`/shapes/${project.shape}.webp`" alt="" width="800" height="600" loading="lazy" class="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.05]">
    </span>
    <span class="flex flex-col" :class="row ? 'sm:mt-4' : 'mt-4'">
      <span class="flex items-baseline justify-between gap-x-4" :class="row && 'flex-wrap sm:flex-nowrap'">
        <span class="font-semibold text-iris">{{ project.name }}</span>
        <span class="shrink-0 text-[0.9375rem] text-soft" :class="row && 'hidden sm:inline'">{{ status }}</span>
      </span>
      <span class="font-semibold leading-snug underline-offset-4 group-hover:underline" :class="row ? 'mt-0.5 sm:mt-1.5 sm:text-xl' : 'mt-1.5 text-xl'">{{ project.line }}</span>
      <span v-if="row" class="mt-1 text-[0.9375rem] text-soft sm:hidden">{{ status }}</span>
    </span>
  </NuxtLink>
</template>

<script setup lang="ts">
import { copy } from '~/data/copy'
import type { Project } from '~/data/projects'

/** `row` lays the card on its side on phones, so a long list stays short. */
const props = defineProps<{ project: Project; onTint?: boolean; row?: boolean }>()
const status = computed(() => (props.project.built ? copy.projects.built : copy.projects.ready))
</script>
