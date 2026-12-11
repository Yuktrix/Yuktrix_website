<template>
  <div class="border-t border-line">
    <details v-for="(f, i) in items" :key="f.q" class="group border-b border-line" :open="i === 0 && openFirst">
      <summary class="flex min-h-[4rem] cursor-pointer items-center justify-between gap-6 py-4 text-lg font-semibold leading-snug">{{ f.q }}<span class="plus" aria-hidden="true" /></summary>
      <p class="max-w-[62ch] pb-6 text-soft">{{ f.a }}</p>
    </details>
  </div>
</template>

<script setup lang="ts">
defineProps<{ items: { q: string; a: string }[]; openFirst?: boolean }>()
</script>
