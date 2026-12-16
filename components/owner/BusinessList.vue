<template>
  <ul class="grid gap-x-12 border-t border-line md:grid-cols-2">
    <li v-for="b in shown" :key="b.slug" class="border-b border-line">
      <NuxtLink :to="`/business/${b.slug}`" class="group block py-4">
        <span class="block text-xl font-semibold underline-offset-4 group-hover:text-iris group-hover:underline">{{ b.name }}</span>
        <span class="block text-soft">{{ b.short }}</span>
      </NuxtLink>
    </li>
  </ul>
</template>

<script setup lang="ts">
import { businesses } from '~/data/businesses'

const props = withDefaults(defineProps<{ except?: string }>(), { except: '' })
const shown = computed(() => businesses.filter((b) => b.slug !== props.except))
</script>
