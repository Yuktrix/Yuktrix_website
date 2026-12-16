<template>
  <div class="grid gap-9 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-16">
    <div>
      <h2>{{ t.title }}</h2>
      <p class="lead mt-4 text-soft">{{ t.lead }}</p>
      <div class="mt-7 grid gap-2.5" role="group" :aria-label="t.hint">
        <button v-for="(a, i) in business.asks" :key="a.q" type="button" class="chip px-5 py-3 text-left text-lg leading-snug" :aria-pressed="at === i" @click="at = i">{{ a.q }}</button>
      </div>
    </div>
    <div class="on-dark flex min-h-[19rem] flex-col justify-center rounded-panel p-7 sm:p-10 lg:min-h-[24rem] lg:p-14">
      <Transition name="say" mode="out-in">
        <div :key="now.q" aria-live="polite">
          <p class="text-xl leading-relaxed sm:text-2xl sm:leading-relaxed">{{ now.a }}</p>
          <p class="mt-6 border-t border-line pt-4 text-soft">{{ t.from }}: {{ now.from }}</p>
        </div>
      </Transition>
      <p class="mt-2 text-[0.9375rem] text-soft">{{ t.sample }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { businesses, findBusiness, owner } from '~/data/businesses'
import { useBusiness } from '~/composables/useLead'

const props = withDefaults(defineProps<{ fixed?: string }>(), { fixed: '' })
const t = owner.ask
const chosen = useBusiness()
const business = computed(() => findBusiness(props.fixed || chosen.value) ?? businesses[0]!)
const at = ref(0)
watch(business, () => { at.value = 0 })
const now = computed(() => business.value.asks[at.value]!)
</script>

<style scoped>
.say-enter-active, .say-leave-active { transition: opacity 0.16s ease; }
.say-enter-from, .say-leave-to { opacity: 0; }
</style>
