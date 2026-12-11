<template>
  <ul>
    <li v-for="i in items" :key="i" class="flex gap-4 border-t border-line py-4 text-lg leading-snug first:border-0">
      <svg width="22" height="22" viewBox="0 0 20 20" fill="none" class="mt-0.5 shrink-0 text-iris" aria-hidden="true"><path d="m4 10.5 4 4 8-9" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" /></svg>{{ i }}
    </li>
  </ul>
</template>

<script setup lang="ts">
defineProps<{ items: string[] }>()
</script>
