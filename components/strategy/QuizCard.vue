<template>
  <div>
    <h2 class="!text-2xl sm:!text-3xl">{{ t.quizTitle }}</h2>
    <p class="mt-3 text-lg font-semibold">{{ quiz.q }}</p>
    <div class="mt-4 grid gap-2.5">
      <button v-for="(o, i) in quiz.options" :key="o" type="button" class="chip bg-page py-2.5 text-left !font-medium" :aria-pressed="picked === i" @click="picked = i">{{ o }}</button>
    </div>
    <p v-if="picked !== null" role="status" class="mt-4"><strong :class="picked === quiz.answer ? 'text-good' : 'text-bad'">{{ picked === quiz.answer ? t.right : t.wrong }}</strong> {{ quiz.why }}</p>
  </div>
</template>

<script setup lang="ts">
import { strategyCopy as t } from '~/data/strategies'
import type { Lesson } from '~/lib/strategy/types'

defineProps<{ quiz: Lesson['quiz'] }>()
const picked = ref<number | null>(null)
</script>
