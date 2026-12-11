<template>
  <div class="overflow-hidden rounded-panel border border-line bg-page md:grid md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
    <div class="flex min-w-0 flex-col">
      <div class="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
        <div class="min-w-0">
          <p class="truncate font-semibold">{{ t.name }}</p>
          <p class="text-[0.9375rem] text-soft">{{ t.status }}</p>
        </div>
        <div class="seg shrink-0" role="group" :aria-label="t.language">
          <button type="button" class="!px-3" :aria-pressed="lang === 'en'" @click="lang = 'en'">English</button>
          <button type="button" class="!px-3" lang="ta" :aria-pressed="lang === 'ta'" @click="lang = 'ta'">தமிழ்</button>
        </div>
      </div>

      <div ref="thread" class="flex h-[19rem] flex-col gap-3 lg:h-0 lg:min-h-[19rem] lg:flex-1 overflow-y-auto overscroll-contain bg-tint p-5" aria-live="polite" :lang="lang" data-lenis-prevent>
        <p v-if="!chat.length" class="m-auto text-center text-soft" lang="en">{{ t.start }}</p>
        <template v-for="(m, i) in chat" :key="i">
          <p class="bubble self-end rounded-br-md bg-picked text-picked-text">{{ m.q.ask[lang] }}</p>
          <p v-if="m.done" class="bubble self-start rounded-bl-md bg-page">{{ m.q.answer[lang] }}</p>
          <p v-else class="bubble dots self-start rounded-bl-md bg-page" aria-label="Typing"><i /><i /><i /></p>
        </template>
      </div>

      <div class="border-t border-line p-4">
        <div class="flex flex-wrap gap-2" :lang="lang">
          <button v-for="q in questions" :key="q.id" type="button" class="chip py-2 text-left leading-snug" :disabled="busy" @click="ask(q)">{{ q.ask[lang] }}</button>
        </div>
      </div>
    </div>

    <div class="on-dark p-5 sm:p-6">
      <div class="flex items-center justify-between gap-3">
        <p class="font-semibold">{{ ui.demo.checked }}</p>
        <button v-if="chat.length" type="button" class="min-h-[2.75rem] text-[0.9375rem] font-semibold underline underline-offset-4" @click="chat = []; busy = false">{{ ui.demo.reset }}</button>
      </div>
      <TransitionGroup name="log" tag="ol" class="mt-3" :lang="lang">
        <li v-for="(m, i) in [...chat].reverse()" :key="chat.length - i" class="flex gap-3 border-t border-line py-3 first:border-0">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" class="mt-0.5 shrink-0" :class="m.q.id === 'stock' || m.q.id === 'due' ? 'text-good' : 'text-loss'" aria-hidden="true"><path :d="m.q.id === 'stock' || m.q.id === 'due' ? 'm4 10.5 4 4 8-9' : 'M10 4v7m0 4v.5'" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" /></svg>
          <span>{{ m.q.work[lang] }}</span>
        </li>
      </TransitionGroup>
    </div>
  </div>
</template>

<script setup lang="ts">
import { copy } from '~/data/copy'
import { ui } from '~/data/copy-ui'
import { questions, type Lang, type Question } from '~/lib/agentDemo'

const t = copy.demos.agent
const lang = ref<Lang>('en')
const chat = ref<{ q: Question; done: boolean }[]>([{ q: questions[0]!, done: true }])
const busy = ref(false)
const thread = ref<HTMLElement>()
const down = () => nextTick(() => thread.value?.scrollTo({ top: thread.value.scrollHeight, behavior: 'smooth' }))

const ask = (q: Question) => {
  if (busy.value) return
  busy.value = true
  chat.value.push({ q, done: false })
  const mine = chat.value.at(-1)!
  down()
  setTimeout(() => { mine.done = true; busy.value = false; down() }, 1100)
}
</script>

<style scoped>
.bubble { @apply max-w-[85%] rounded-2xl px-4 py-2.5 leading-snug; }
.dots { display: flex; gap: 5px; padding-block: 16px; }
.dots i { width: 7px; height: 7px; border-radius: 50%; background: rgb(var(--edge)); animation: dot 1s infinite; }
.dots i:nth-child(2) { animation-delay: 0.15s; }
.dots i:nth-child(3) { animation-delay: 0.3s; }
@keyframes dot { 30% { transform: translateY(-5px); } 60% { transform: none; } }
.log-enter-active { transition: opacity 0.3s ease 0.6s; }
.log-enter-from { opacity: 0; }
</style>
