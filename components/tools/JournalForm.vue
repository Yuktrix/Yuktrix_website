<template>
  <form class="rounded-panel border border-line p-5 sm:p-8" novalidate @submit.prevent="add">
    <h2 class="!text-2xl">Log a trade</h2>
    <div class="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
      <label class="col-span-2 block"><span class="mb-1.5 block font-medium">What did you trade?</span><input v-model="draft.name" class="field" placeholder="Nifty 25000 CE" maxlength="40"></label>
      <label class="block"><span class="mb-1.5 block font-medium">Day</span><input v-model="draft.day" type="date" class="field" :max="dayOf(new Date())"></label>
      <label class="block"><span class="mb-1.5 block font-medium">Time you entered</span><input v-model="draft.time" type="time" class="field"></label>
      <div><span class="mb-1.5 block font-medium">You first</span><div class="seg flex"><button v-for="s in (['buy', 'sell'] as const)" :key="s" type="button" class="flex-1 !px-2" :aria-pressed="draft.side === s" @click="draft.side = s">{{ s === 'buy' ? 'Bought' : 'Sold' }}</button></div></div>
      <NumField v-model="draft.qty" label="Quantity" :min="1" :max="1000000" whole />
      <NumField v-model="draft.entry" label="Entry premium" rupee :min="0.05" :max="100000" />
      <NumField v-model="draft.exit" label="Exit premium" rupee :min="0" :max="100000" />
    </div>

    <h3 class="mt-8">Now be honest with yourself</h3>
    <div class="mt-4 grid gap-5 lg:grid-cols-2">
      <label class="block"><span class="mb-1.5 block font-medium">Why did you take it?</span><select v-model="draft.why" class="field"><option v-for="w in REASONS" :key="w">{{ w }}</option></select></label>
      <label class="block"><span class="mb-1.5 block font-medium">Stop-loss you planned (leave blank if none)</span><input v-model="stop" class="field" inputmode="decimal" autocomplete="off"></label>
      <fieldset class="lg:col-span-2"><legend class="mb-2 font-medium">What went wrong, in your view? Pick any, or none.</legend><div class="flex flex-wrap gap-2"><button v-for="s in SLIPS" :key="s" type="button" class="chip" :aria-pressed="draft.slips.includes(s)" @click="toggle(s)">{{ s }}</button></div></fieldset>
      <fieldset class="lg:col-span-2"><legend class="mb-2 font-medium">How did you feel?</legend><div class="flex flex-wrap gap-2"><button v-for="m in MOODS" :key="m" type="button" class="chip" :aria-pressed="draft.mood === m" @click="draft.mood = draft.mood === m ? '' : m">{{ m }}</button></div></fieldset>
      <label class="block lg:col-span-2"><span class="mb-1.5 block font-medium">What will you do differently next time? (optional)</span><input v-model="draft.note" class="field" maxlength="160"></label>
    </div>

    <div class="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
      <button type="submit" class="btn-go">Add this trade</button>
      <p class="font-semibold tabular-nums">You keep <span :class="preview < 0 ? 'text-loss' : 'text-good'">{{ rupees(preview, true) }}</span> after charges</p>
    </div>
    <p v-if="failed" role="alert" class="mt-3 font-medium text-bad">{{ failed }}</p>
    <slot />
  </form>
</template>

<script setup lang="ts">
import NumField from '~/components/tools/NumField.vue'
import { MOODS, REASONS, SLIPS } from '~/lib/coach'
import { PLANNED, netOf, type Side, type Trade } from '~/lib/options'
import { rupees } from '~/composables/useOption'

const emit = defineEmits<{ add: [trade: Trade] }>()
const dayOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const timeOf = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
const draft = reactive({ name: '', day: '', time: '', side: 'buy' as Side, qty: 65, entry: 100, exit: 110, why: PLANNED, note: '', mood: '', slips: [] as string[] })
const stop = ref(''), failed = ref('')
const preview = computed(() => netOf({ ...draft, id: '' }))
const toggle = (s: string) => { draft.slips = draft.slips.includes(s) ? draft.slips.filter((x) => x !== s) : [...draft.slips, s] }
const now = () => { const d = new Date(); Object.assign(draft, { day: dayOf(d), time: timeOf(d) }) }
onMounted(now)

const add = () => {
  const planned = Number(stop.value.replace(/[,\s₹]/g, ''))
  if (!draft.day || !draft.time) { failed.value = 'Add the day and time.'; return }
  if (stop.value.trim() && !(planned > 0)) { failed.value = 'The stop-loss should be a number, or blank.'; return }
  if (stop.value.trim() && (draft.side === 'buy' ? planned >= draft.entry : planned <= draft.entry)) { failed.value = draft.side === 'buy' ? 'When you buy, the stop-loss goes below your entry.' : 'When you sell, the stop-loss goes above your entry.'; return }
  failed.value = ''
  emit('add', { ...draft, id: `${Date.now()}-${Math.round(Math.random() * 1e6)}`, name: draft.name.trim(), note: draft.note.trim(), slips: [...draft.slips], stop: planned > 0 ? planned : undefined })
  Object.assign(draft, { note: '', why: PLANNED, mood: '', slips: [] }); stop.value = ''; now()
}
</script>
