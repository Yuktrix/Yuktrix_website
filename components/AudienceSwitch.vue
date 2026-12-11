<template>
  <div class="seg" role="tablist" :aria-label="copy.home.switchLabel" @keydown.left.prevent="pick('trader')" @keydown.right.prevent="pick('business')">
    <button v-for="a in (['trader', 'business'] as const)" :id="`tab-${a}`" :key="a" type="button" role="tab" :aria-selected="audience === a" :tabindex="audience === a ? 0 : -1" @click="audience = a">{{ copy.home[a].tab }}</button>
  </div>
</template>

<script setup lang="ts">
import { copy } from '~/data/copy'
import { useAudience } from '~/composables/useLead'

const audience = useAudience()
const pick = (a: 'trader' | 'business') => {
  audience.value = a
  nextTick(() => document.getElementById(`tab-${a}`)?.focus())
}
</script>
