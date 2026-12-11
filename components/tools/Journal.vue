<template>
  <div>
    <div class="seg mb-5 flex sm:inline-flex"><button v-for="t in tabs" :key="t.id" type="button" class="flex-1 !px-3 sm:!px-6" :aria-pressed="tab === t.id" @click="tab = t.id">{{ t.name }}</button></div>

    <div v-if="isExample" class="mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 rounded-panel bg-sandal px-6 py-3">
      <p class="font-medium">These trades are invented, to show you the report.</p>
      <button type="button" class="link min-h-[2.75rem]" @click="reset">Clear it and start mine</button>
    </div>

    <div v-show="tab === 'log'">
      <div class="overflow-hidden rounded-panel p-6 sm:p-9" :class="status.state === 'stop' ? 'bg-bad text-white' : status.state === 'slow' ? 'bg-sandal' : 'on-dark'">
        <div class="grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-center">
          <div aria-live="polite">
            <p class="text-3xl font-semibold leading-tight sm:text-5xl">{{ headline }}</p>
            <p class="mt-3 max-w-[46ch] text-lg" :class="status.state === 'stop' ? '' : 'text-soft'">{{ explain }}</p>
          </div>
          <dl class="grid grid-cols-3 gap-4 tabular-nums">
            <div v-for="x in today" :key="x.label" class="flex flex-col-reverse justify-end"><dt class="mt-1 text-[0.9375rem] leading-snug">{{ x.label }}</dt><dd class="text-xl font-semibold sm:text-2xl">{{ x.value }}</dd></div>
          </dl>
        </div>
      </div>
      <details class="mt-4 rounded-panel border border-line px-5 sm:px-8">
        <summary class="flex min-h-[4rem] cursor-pointer items-center justify-between gap-6 text-lg font-semibold">My daily limits<span class="plus" aria-hidden="true" /></summary>
        <div class="grid gap-4 pb-7 sm:grid-cols-3">
          <NumField v-model="saved.limits.loss" label="Stop after losing" rupee :min="100" :max="100000000" />
          <NumField v-model="saved.limits.trades" label="Stop after this many trades" :min="1" :max="100" whole />
          <NumField v-model="saved.limits.streak" label="Stop after losses in a row" :min="1" :max="20" whole />
        </div>
      </details>
      <JournalForm class="mt-4" @add="add"><p v-if="feedback" role="status" class="mt-4 rounded-xl bg-tint px-4 py-3 font-medium">{{ feedback }}</p></JournalForm>
      <div v-if="!trades.length" class="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-panel bg-tint p-6 sm:px-9">
        <p class="text-lg font-semibold">New here? See what the report looks like with a month of trades.</p>
        <button type="button" class="btn-line" @click="example">Show me an example</button>
      </div>
    </div>

    <JournalReport v-if="tab === 'report'" :trades="trades" :limits="saved.limits" :guess="saved.guess" :focus="saved.focus" @guess="saved.guess = $event" @focus="saved.focus = $event ? { id: $event, since: Date.now() } : null" @example="example" />

    <div v-if="tab === 'all'">
      <div class="flex flex-wrap items-center justify-between gap-x-6">
        <h2 class="!text-2xl">All trades</h2>
        <div v-if="trades.length" class="flex flex-wrap gap-x-6">
          <button type="button" class="link min-h-[2.75rem]" @click="download">Download as a spreadsheet</button>
          <button type="button" class="link min-h-[2.75rem]" :class="sure && '!text-bad'" @click="clear">{{ sure ? 'Sure? This can’t be undone' : 'Delete all' }}</button>
        </div>
      </div>
      <p v-if="!trades.length" class="mt-4 text-soft">Nothing logged yet.</p>
      <ul v-else class="mt-4 border-t border-line">
        <li v-for="t in [...trades].reverse()" :key="t.id" class="grid grid-cols-[1fr_auto] items-center gap-x-5 border-b border-line py-3 sm:grid-cols-[1fr_auto_auto]">
          <span><span class="block font-semibold">{{ t.name || 'Trade' }}</span><span class="block text-[0.9375rem] text-soft">{{ nice(t.day) }}, {{ t.time }}. {{ t.side === 'buy' ? 'Bought' : 'Sold' }} {{ t.qty }} at ₹{{ t.entry }}, closed at ₹{{ t.exit }}. {{ [t.why, ...(t.slips ?? []), t.mood].filter(Boolean).join(', ') }}.<template v-if="t.note"> “{{ t.note }}”</template></span></span>
          <span class="text-right text-lg font-semibold tabular-nums" :class="netOf(t) < 0 ? 'text-loss' : 'text-good'">{{ rupees(netOf(t), true) }}</span>
          <button type="button" class="link col-span-2 min-h-[2.75rem] justify-self-start sm:col-span-1" :aria-label="`Delete ${t.name || 'trade'}, ${nice(t.day)} ${t.time}`" @click="saved.trades = saved.trades.filter((x) => x.id !== t.id)">Delete</button>
        </li>
      </ul>
    </div>
    <p v-if="unsaved" role="alert" class="mt-4 font-medium text-bad">Your browser wouldn’t save that. Private windows often don’t.</p>
    <p class="mt-5 text-[0.9375rem] text-soft">Your trades are saved only in this browser. We never see them.</p>
  </div>
</template>

<script setup lang="ts">
import JournalForm from '~/components/tools/JournalForm.vue'
import JournalReport from '~/components/tools/JournalReport.vue'
import NumField from '~/components/tools/NumField.vue'
import { useMember } from '~/composables/useMember'
import { rupees } from '~/composables/useOption'
import { habit, habitsOf, inOrder, type Focus } from '~/lib/coach'
import { PLANNED, dayStatus, netOf, type Limits, type Side, type Trade } from '~/lib/options'

const blank = () => ({ trades: [] as Trade[], limits: { loss: 5000, trades: 5, streak: 3 } as Limits, guess: '', focus: null as Focus | null })
const saved = reactive(blank())
const trades = computed(() => inOrder(saved.trades))
const tab = ref<'log' | 'report' | 'all'>('log')
const tabs = [{ id: 'log', name: 'Log a trade' }, { id: 'report', name: 'My report' }, { id: 'all', name: 'All trades' }] as const
const dayOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const nice = (day: string) => new Date(`${day}T00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
const now = ref(''), feedback = ref(''), unsaved = ref(false)

/* ---------- Saving, in this browser only. Each person signed in has their own. ---------- */
const { member } = useMember()
const key = computed(() => (member.value ? `yuktrix-journal:${member.value.phone || member.value.mail.toLowerCase()}` : ''))
const isExample = computed(() => saved.trades.some((t) => t.id.startsWith('example')))
let loading = false
const open = () => {
  loading = true
  now.value = dayOf(new Date()); feedback.value = ''
  Object.assign(saved, blank())
  try {
    const x = key.value && JSON.parse(localStorage.getItem(key.value) || 'null')
    if (x && Array.isArray(x.trades)) Object.assign(saved, { trades: x.trades, guess: x.guess || '', focus: x.focus || null, limits: { ...saved.limits, ...x.limits } })
  } catch { /* Nothing saved, or it can't be read */ }
  nextTick(() => { loading = false })
}
onMounted(() => { open(); watch(key, open) })
watch(saved, () => {
  if (loading || !key.value || isExample.value) return
  try { localStorage.setItem(key.value, JSON.stringify(saved)); unsaved.value = false } catch { unsaved.value = true }
}, { deep: true, flush: 'sync' })

const reset = () => { open(); tab.value = 'log' }
const add = (t: Trade) => {
  if (isExample.value) open()
  saved.trades.push(t)
  now.value = dayOf(new Date())
  const broke = [...(habitsOf(saved.trades, saved.limits).get(t.id) ?? [])].map((id) => habit(id).name.toLowerCase())
  feedback.value = broke.length ? `Added. We’ve marked it as: ${broke.join(', ')}.` : netOf(t) < 0 ? 'Added. A loss that kept to your rules. That’s the cost of doing business.' : 'Added. You kept to your rules.'
}
const sure = ref(false)
const clear = () => {
  if (!sure.value) { sure.value = true; setTimeout(() => { sure.value = false }, 4000); return }
  if (isExample.value) open()
  else Object.assign(saved, { trades: [], guess: '', focus: null })
  sure.value = false
}
const download = () => {
  // A leading = + - @ would run as a formula in Excel, so it gets a quote in front.
  const safe = (v: string | number) => `"${(typeof v === 'string' && /^[=+\-@\t\r]/.test(v) ? `'${v}` : String(v)).replace(/"/g, '""')}"`
  const lines = [['Day', 'Time', 'Trade', 'Side', 'Quantity', 'Entry', 'Exit', 'Planned stop', 'Kept after charges', 'Why', 'What went wrong', 'Feeling', 'Next time'],
    ...trades.value.map((t) => [t.day, t.time, t.name, t.side, t.qty, t.entry, t.exit, t.stop ?? '', Number(netOf(t).toFixed(2)), t.why, (t.slips ?? []).join('; '), t.mood ?? '', t.note])]
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob(['﻿', lines.map((l) => l.map(safe).join(',')).join('\r\n')], { type: 'text/csv' }))
  a.download = 'trading-journal.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

/* ---------- An invented month, to show the report ---------- */
const example = () => {
  const rows: [ago: number, time: string, name: string, side: Side, qty: number, entry: number, exit: number, why: string, mood: string, slips: string[], stop?: number][] = [
    [14, '09:35', 'Nifty 25000 CE', 'buy', 65, 92, 118, PLANNED, 'Calm', [], 78], [14, '13:40', 'Nifty 25100 CE', 'buy', 65, 61, 48, 'Bored', 'Tired', []],
    [13, '09:50', 'Nifty 24900 PE', 'buy', 65, 84, 70, PLANNED, 'Calm', [], 70], [13, '10:05', 'Nifty 24900 PE', 'buy', 130, 72, 51, 'Winning back a loss', 'Angry', ['Traded too big']],
    [12, '09:40', 'Nifty 25200 CE', 'sell', 65, 48, 22, PLANNED, 'Calm', [], 64], [11, '11:15', 'Bank Nifty 57000 CE', 'buy', 30, 210, 265, PLANNED, 'Calm', [], 180],
    [11, '14:20', 'Bank Nifty 57200 CE', 'buy', 30, 160, 118, 'Fear of missing out', 'Greedy', ['Entered too late']], [10, '09:45', 'Nifty 25000 PE', 'buy', 65, 78, 102, PLANNED, 'Calm', [], 66],
    [10, '10:30', 'Nifty 25050 PE', 'buy', 65, 70, 41, PLANNED, 'Nervous', ['Moved my stop'], 60], [7, '10:10', 'Nifty 25300 CE', 'sell', 65, 40, 52, PLANNED, 'Calm', [], 52],
    [7, '10:25', 'Nifty 25300 CE', 'sell', 130, 53, 66, 'Winning back a loss', 'Angry', []], [6, '09:38', 'Nifty 25150 CE', 'buy', 65, 88, 121, PLANNED, 'Calm', [], 74],
    [6, '14:35', 'Nifty 25100 PE', 'buy', 65, 66, 49, 'A tip from someone', 'Greedy', []], [5, '09:42', 'Nifty 25050 CE', 'buy', 65, 95, 81, PLANNED, 'Calm', [], 81],
    [5, '09:58', 'Nifty 25050 CE', 'buy', 130, 83, 64, 'Winning back a loss', 'Angry', ['Traded too big']], [4, '10:20', 'Nifty 25100 CE', 'buy', 65, 74, 99, PLANNED, 'Calm', [], 62],
    [4, '14:10', 'Nifty 25200 CE', 'buy', 65, 54, 37, 'Fear of missing out', 'Greedy', ['Entered too late']], [3, '09:36', 'Bank Nifty 57100 PE', 'buy', 30, 190, 246, PLANNED, 'Calm', [], 165],
    [3, '11:05', 'Nifty 25150 PE', 'buy', 65, 68, 76, PLANNED, 'Nervous', ['Got out too early'], 58], [1, '09:55', 'Nifty 25200 PE', 'buy', 65, 81, 58, PLANNED, 'Calm', ['No stop-loss']],
  ]
  // Keep the days as weekdays, so nobody seems to have traded on a Sunday.
  const days: string[] = []
  for (let k = 1; days.length < 15; k++) { const d = new Date(Date.now() - k * 864e5); if (d.getDay() % 6) days.push(dayOf(d)) }
  Object.assign(saved, { guess: '', focus: null, trades: rows.map(([ago, time, name, side, qty, entry, exit, why, mood, slips, stop], k) => ({ id: `example-${String(k).padStart(2, '0')}`, day: days[ago - 1]!, time, name, side, qty, entry, exit, why, mood, slips, stop, note: '' })) })
  tab.value = 'report'
}

/* ---------- Today ---------- */
const status = computed(() => dayStatus(trades.value.filter((t) => t.day === now.value), saved.limits))
const headline = computed(() => (status.value.state === 'stop' ? 'Stop. You’re done for today.' : status.value.state === 'slow' ? 'Careful. You’re close to your limit.' : 'You’re inside your limits.'))
const explain = computed(() => {
  const s = status.value, l = saved.limits
  if (s.reason === 'loss') return `You’ve lost ${rupees(-s.net)}, and you said ${rupees(l.loss)} was enough. The market opens again tomorrow. Make sure you can too.`
  if (s.reason === 'streak') return `That’s ${s.streak} losses in a row. The next one wouldn’t be a trade, it would be an argument.`
  if (s.reason === 'trades') return `You’ve made the ${l.trades} trades you allowed yourself. Anything more is entertainment.`
  if (s.state === 'slow') return `You can lose ${rupees(s.left)} more, and you have ${s.tradesLeft} ${s.tradesLeft === 1 ? 'trade' : 'trades'} left. Only take one you’d be proud to write down.`
  return `You can lose up to ${rupees(l.loss)} today, over ${l.trades} trades. Past that, you’ve promised to stop.`
})
const today = computed(() => [
  { label: 'Today, after charges', value: rupees(status.value.net, true) }, { label: 'You can still lose', value: rupees(status.value.left) }, { label: 'Trades left', value: String(status.value.tradesLeft) },
])
</script>
