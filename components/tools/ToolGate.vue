<template>
  <div>
    <div v-if="member" class="mb-4 flex flex-wrap items-center justify-between gap-x-6">
      <p class="text-soft" role="status">{{ fill(t.hello, { name: member.name }) }}</p>
      <button type="button" class="link min-h-[2.75rem]" @click="leave">{{ t.out }}</button>
    </div>
    <div class="grid">
      <div ref="tool" class="min-w-0 [grid-area:1/1]" :class="!member && 'locked'" :inert="!member" tabindex="-1"><slot /></div>
      <div v-if="ready && !member" class="z-10 mt-6 w-full max-w-xl self-start justify-self-center rounded-panel border border-line bg-page p-6 shadow-[0_24px_70px_rgb(28_34_96/0.22)] [grid-area:1/1] sm:mt-10 sm:p-9">
        <SignInForm :title="t.title" :body="t.body" :button="t.button" :source="name" about="tools" @done="tool?.focus({ preventScroll: true })" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import SignInForm from '~/components/SignInForm.vue'
import { fill } from '~/data/copy'
import { toolCopy } from '~/data/tools'
import { useMember } from '~/composables/useMember'

const props = defineProps<{ name: string }>()
const t = toolCopy.signIn
const { member, ready, load, leave } = useMember()
const tool = ref<HTMLElement>()
onMounted(() => load(props.name))
</script>

<style scoped>
.locked { max-height: 50rem; overflow: hidden; filter: blur(6px); opacity: 0.45; }
[tabindex='-1']:focus { outline: none; }
</style>
