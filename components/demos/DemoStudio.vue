<template>
  <div class="grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12 xl:gap-16">
    <div class="flex flex-col lg:justify-center">
      <h2>{{ copy.home.demos.title }}</h2>
      <p class="lead mt-4 text-soft">{{ copy.home.demos.lead }}</p>
      <div class="-mx-5 mt-7 flex gap-2 lg:mt-[min(1.75rem,2.5svh)] overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0 lg:flex-wrap" role="tablist" :aria-label="copy.home.demos.title" @keydown.right.prevent="step(1)" @keydown.left.prevent="step(-1)">
        <button v-for="k in order" :id="`demo-${k}`" :key="k" type="button" role="tab" class="chip shrink-0" :aria-selected="tab === k" :tabindex="tab === k ? 0 : -1" @click="tab = k">{{ t.tabs[k] }}</button>
      </div>
      <h3 class="mt-8 text-2xl lg:mt-[min(3rem,3.5svh)]">{{ t[tab].title }}</h3>
      <p class="mt-2 max-w-[48ch] text-lg text-soft">{{ t[tab].body }}</p>
      <a href="#start" class="btn-line mt-6 hidden self-start lg:inline-flex">{{ t.cta }}</a>
    </div>
    <div class="min-w-0" role="tabpanel" :aria-labelledby="`demo-${tab}`">
      <KeepAlive><component :is="panels[tab]" class="lg:h-full" /></KeepAlive>
      <a href="#start" class="btn-line mt-6 w-full lg:hidden">{{ t.cta }}</a>
    </div>
  </div>
</template>

<script setup lang="ts">
import { copy } from '~/data/copy'
import { useAudience } from '~/composables/useLead'
import AgentDemo from './AgentDemo.vue'
import BoardDemo from './BoardDemo.vue'
import TesterDemo from './TesterDemo.vue'

type Tab = 'tester' | 'agent' | 'board'
const t = copy.demos
const panels = { tester: TesterDemo, agent: AgentDemo, board: BoardDemo }
const audience = useAudience()
const order = computed<Tab[]>(() => (audience.value === 'trader' ? ['tester', 'agent', 'board'] : ['agent', 'board', 'tester']))
const tab = ref<Tab>(order.value[0]!)
watch(audience, () => { tab.value = order.value[0]! })
const step = (d: number) => {
  tab.value = order.value[(order.value.indexOf(tab.value) + d + 3) % 3]!
  nextTick(() => document.getElementById(`demo-${tab.value}`)?.focus())
}
</script>
