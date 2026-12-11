<template>
  <dl class="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
    <div v-for="(s, i) in items" :key="s.label" class="flex flex-col-reverse justify-end" :class="items.length % 2 && i === items.length - 1 && 'col-span-2 sm:col-span-1'">
      <dt class="mt-1 text-[0.9375rem] leading-snug text-soft">{{ s.label }}</dt>
      <dd class="text-2xl font-semibold tabular-nums leading-tight sm:text-3xl" :class="s.bad && 'text-loss'">{{ s.value }}</dd>
    </div>
  </dl>
</template>

<script setup lang="ts">
defineProps<{ items: { label: string; value: string; bad?: boolean }[] }>()
</script>
