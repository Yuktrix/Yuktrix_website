<template>
  <div @input="touched = true" @change="touched = true">
    <div class="grid overflow-clip rounded-panel border border-line lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div class="bg-page p-5 sm:p-8">
        <p class="mb-5 text-soft">{{ hint }}</p>
        <slot name="inputs" />
      </div>
      <div class="on-dark min-w-0 p-5 sm:p-8"><div class="lg:sticky lg:top-28"><slot /></div></div>
    </div>
    <p class="mt-4 text-[0.9375rem] text-soft">{{ t.note }}</p>
    <Transition name="open">
      <div v-if="touched" class="open grid">
        <div class="min-h-0 overflow-hidden">
          <div class="mt-6 rounded-panel bg-sandal p-6 sm:p-9">
            <QuickLead :title="t.offer" :body="t.offerBody" :button="t.offerButton" need="A tool for my trading" :source="`Free tool: ${name}`" />
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { toolCopy as t } from '~/data/tools'

withDefaults(defineProps<{ name: string; hint?: string }>(), { hint: t.hint })
const touched = ref(false)
</script>

<style scoped>
.open { grid-template-rows: 1fr; transition: grid-template-rows 0.36s cubic-bezier(.2,.8,.2,1); }
.open-enter-from { grid-template-rows: 0fr; }
</style>
