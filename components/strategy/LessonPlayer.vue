<template>
  <div class="lg:grid lg:grid-cols-[2fr_1fr] lg:items-center lg:gap-10">
    <div data-hide-bar>
      <div ref="stageEl" class="-mx-5 h-[clamp(17.5rem,44svh,21rem)] touch-pan-y sm:-mx-8 lg:mx-0 lg:h-[min(33rem,calc(100svh-23rem))] lg:min-h-[19rem]" @pointerdown="down" @pointerup="up">
        <StrategyStage :view="view" :quick="dragging" @spare="spare = $event" />
      </div>
      <input :value="step + 1" type="range" min="1" :max="total" step="1" :aria-label="lesson.name" :aria-valuetext="`${fill(t.step, { n: step + 1, m: total })}: ${now.title}`" :style="{ '--fill': `${(step / (total - 1)) * 100}%` }" @input="scrub" @change="dragging = false">
    </div>

    <div ref="panel" class="mt-2 lg:mt-0" data-hide-bar>
      <SignInForm v-if="locked" small :title="t.signIn.title" :body="t.signIn.body" :button="t.signIn.button" :source="lesson.name" about="strategies" @done="unlocked">
        <button type="button" class="link mt-3 min-h-[2.75rem] w-full" @click="locked = false">{{ t.signIn.back }}</button>
      </SignInForm>
      <div v-else>
        <div class="min-h-[10.5rem]" aria-live="polite">
          <p class="text-soft">{{ fill(t.step, { n: step + 1, m: total }) }}</p>
          <h2 class="mt-1 !text-2xl lg:!text-3xl">{{ now.title }}</h2>
          <p class="mt-3 text-lg leading-relaxed">{{ now.text }}</p>
          <ul v-if="lesson.lines.length" class="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-semibold"><li v-for="(l, i) in lesson.lines" :key="l.name" class="flex items-center gap-2"><span class="grid h-5 w-8 place-items-center rounded-md bg-night" aria-hidden="true"><span class="h-1 w-5 rounded" :style="{ background: LINES[i] }" /></span>{{ l.name }}</li></ul>
          <p v-if="spare.length" class="mt-2 font-semibold">{{ spare.join(', ') }}</p>
        </div>
        <div class="mt-5 grid grid-cols-[1fr_2fr] gap-3">
          <button type="button" class="btn-line" :disabled="!step" :class="!step && 'opacity-40'" @click="go(step - 1)">{{ t.back }}</button>
          <button v-if="step < total - 1" type="button" class="btn-go" @click="go(step + 1)">{{ t.next }}</button>
          <a v-else href="#plan" class="btn-go">{{ t.toPlan }}</a>
        </div>
        <p v-if="ready && !member" class="mt-4 text-soft">{{ t.open }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import SignInForm from '~/components/SignInForm.vue'
import StrategyStage from '~/components/strategy/StrategyStage.vue'
import { fill } from '~/data/copy'
import { strategyCopy as t } from '~/data/strategies'
import { useMember } from '~/composables/useMember'
import { LINES, viewOf, type Lesson } from '~/lib/strategy/types'

const props = defineProps<{ lesson: Lesson }>()
const { member, ready, load } = useMember()
const step = ref(0), locked = ref(false), dragging = ref(false), spare = ref<string[]>([]), panel = ref<HTMLElement>()
const total = computed(() => props.lesson.steps.length), now = computed(() => props.lesson.steps[step.value]!)
const view = computed(() => viewOf(props.lesson, step.value))
onMounted(() => load(props.lesson.name, 'strategies'))

const go = (n: number) => {
  if (n > 0 && !member.value) {
    locked.value = true
    nextTick(() => { panel.value?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true }); if (innerWidth < 1024) panel.value?.scrollIntoView({ block: 'start', behavior: 'smooth' }) })
    return
  }
  locked.value = false
  step.value = Math.max(0, Math.min(total.value - 1, n))
  if (step.value === total.value - 1) finish()
}
const unlocked = () => { locked.value = false; go(1); nextTick(() => panel.value?.parentElement?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })) }
const scrub = (e: Event) => {
  const box = e.target as HTMLInputElement
  dragging.value = true; go(Number(box.value) - 1); box.value = String(step.value + 1)
}
const finish = () => {
  try {
    const done = new Set<string>(JSON.parse(localStorage.getItem('yuktrix-lessons') || '[]')); done.add(props.lesson.slug)
    localStorage.setItem('yuktrix-lessons', JSON.stringify([...done]))
  } catch { /* It just won't show as done */ }
}
// Swipe the laptop to move on, away from the screen edges where phones use it to go back.
let from: { x: number; y: number } | null = null
const down = (e: PointerEvent) => { from = e.pointerType === 'touch' && e.clientX > 24 && e.clientX < innerWidth - 24 ? { x: e.clientX, y: e.clientY } : null }
const up = (e: PointerEvent) => {
  if (!from) return
  const dx = e.clientX - from.x, dy = e.clientY - from.y
  from = null
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) go(step.value + (dx < 0 ? 1 : -1))
}
</script>
