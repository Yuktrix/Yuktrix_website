<template>
  <div>
    <!-- Not enough yet -->
    <div v-if="trades.length < LEAST" class="rounded-panel bg-tint p-6 sm:p-9">
      <p class="text-xl font-semibold sm:text-2xl">{{ LEAST - trades.length }} more {{ LEAST - trades.length === 1 ? 'trade' : 'trades' }} and your report begins</p>
      <p class="mt-2 max-w-[60ch] text-soft">Anyone can have one bad trade. It takes a few to spot a habit.</p>
      <div class="mt-5 flex gap-2" aria-hidden="true"><span v-for="k in LEAST" :key="k" class="h-4 w-4 rounded-full" :class="k <= trades.length ? 'bg-iris' : 'bg-line'" /></div>
      <button v-if="!trades.length" type="button" class="btn-line mt-6" @click="$emit('example')">Show me an example</button>
    </div>

    <!-- Their view first -->
    <div v-else-if="!guess" class="rounded-panel bg-sandal p-6 sm:p-9">
      <h2 class="!text-2xl sm:!text-3xl">Before you look, what do you think costs you most?</h2>
      <p class="mt-2 text-soft">Answer honestly. We’ll compare it with your trades.</p>
      <div class="mt-6 flex flex-wrap gap-2.5"><button v-for="(h, id) in HABITS" :key="id" type="button" class="chip bg-page" @click="$emit('guess', String(id))">{{ h.name }}</button><button type="button" class="chip" @click="$emit('guess', 'unsure')">I’m not sure</button></div>
    </div>

    <template v-else>
      <h2>{{ top ? (top.cost ? `${top.name} cost you ${rupees(top.cost)}` : `Watch this one: ${top.name.toLowerCase()}`) : 'No expensive habits so far' }}</h2>
      <p class="lead mt-3 text-soft">{{ compare }} <button type="button" class="link" @click="$emit('guess', '')">Change my answer</button></p>
      <p v-if="trades.length < 20" class="mt-2 text-soft">You’ve logged {{ trades.length }} trades, so treat these as clues. At 20 they’re worth trusting more.</p>

      <!-- What to work on -->
      <div v-if="focus || top" class="on-dark mt-7 rounded-panel p-6 sm:p-9">
        <template v-if="focus && steps">
          <p class="font-semibold text-soft">{{ steps.done ? 'Your last ten trades' : 'Your focus for the next ten trades' }}</p>
          <p class="mt-2 max-w-[30ch] text-2xl font-semibold leading-tight sm:text-4xl">{{ habit(focus.id).rule }}</p>
          <div class="mt-6 flex flex-wrap gap-2" aria-hidden="true"><span v-for="k in GOAL" :key="k" class="grid h-9 w-9 place-items-center rounded-lg font-bold" :class="steps.kept[k - 1] === undefined ? 'bg-raised' : steps.kept[k - 1] ? 'bg-good text-deepest' : 'bg-loss text-deepest'">{{ steps.kept[k - 1] === undefined ? '' : steps.kept[k - 1] ? '✓' : '×' }}</span></div>
          <p class="mt-4 text-lg">{{ status }}</p>
          <button type="button" class="link mt-2 min-h-[2.75rem]" @click="$emit('focus', null)">{{ steps.done ? 'Choose my next focus' : 'Choose a different focus' }}</button>
        </template>
        <template v-else-if="top">
          <p class="font-semibold text-soft">Fix this one first</p>
          <p class="mt-2 max-w-[30ch] text-2xl font-semibold leading-tight sm:text-4xl">{{ top.rule }}</p>
          <button type="button" class="btn-go mt-6" @click="$emit('focus', top.id)">Make it my focus for ten trades</button>
        </template>
      </div>

      <!-- Every habit -->
      <section v-if="leaks.length" class="mt-12">
        <h2 class="!text-2xl sm:!text-3xl">Where your money went</h2>
        <p class="mt-2 text-soft">One trade can be in more than one row. Open a row to see the trades and the fix.</p>
        <div class="mt-5 border-t border-line">
          <details v-for="l in leaks" :key="l.id" class="border-b border-line">
            <summary class="grid min-h-[4rem] cursor-pointer grid-cols-[1fr_auto_auto] items-center gap-x-5 gap-y-2 py-4">
              <span class="font-semibold sm:text-lg">{{ l.name }} <span class="font-normal text-soft">({{ l.trades.length }} {{ l.trades.length === 1 ? 'trade' : 'trades' }})</span></span>
              <span class="text-right font-semibold tabular-nums sm:text-lg" :class="l.cost && 'text-loss'">{{ l.cost ? rupees(-l.cost) : 'Can’t tell' }}</span><span class="plus" aria-hidden="true" />
              <span class="col-span-3 h-2.5 overflow-hidden rounded-full bg-tint" aria-hidden="true"><span class="block h-full rounded-r bg-loss" :style="{ width: `${Math.round((l.cost / (leaks[0]!.cost || 1)) * 100)}%` }" /></span>
            </summary>
            <div class="grid gap-6 pb-7 lg:grid-cols-2">
              <div><p class="font-semibold">How to fix it</p><p class="mt-1">{{ l.rule }}</p><p class="mt-4 font-semibold">How we spotted it</p><p class="mt-1 text-soft">{{ l.how }}</p><button v-if="focus?.id !== l.id" type="button" class="btn-line mt-5" @click="$emit('focus', l.id)">Make this my focus</button><p v-else class="mt-5 font-semibold text-good">This is your focus</p></div>
              <ul class="tabular-nums"><li v-for="x in l.trades.slice(-5)" :key="x.id" class="flex justify-between gap-4 border-b border-line py-2 last:border-0"><span>{{ x.name || 'Trade' }}<span class="text-soft">, {{ nice(x.day) }} {{ x.time }}</span></span><span class="font-semibold" :class="netOf(x) < 0 ? 'text-loss' : 'text-good'">{{ rupees(netOf(x), true) }}</span></li></ul>
            </div>
          </details>
        </div>
      </section>

      <!-- The numbers -->
      <section class="mt-12">
        <h2 class="!text-2xl sm:!text-3xl">Your numbers</h2>
        <div class="on-dark mt-5 rounded-panel p-6 sm:p-9">
          <ToolStats class="lg:!grid-cols-4" :items="stats" />
          <AccountChart v-if="d.clean < d.count" class="mt-10" :lines="lines" />
          <AccountChart v-else class="mt-10" :lines="lines.slice(0, 1)" />
          <p class="mt-3 text-[0.9375rem] text-soft">The second line leaves out the trades that broke your rules. It’s hindsight, so take it as a clue.</p>
          <div class="mt-10">
            <p class="mb-3 font-semibold" id="split">Split your results by</p>
            <div class="flex flex-wrap gap-2" role="group" aria-labelledby="split"><button v-for="(name, id) in SPLITS" :key="id" type="button" class="chip" :aria-pressed="by === id" @click="by = id">{{ name }}</button></div>
            <ul class="mt-6 grid gap-3 tabular-nums">
              <li v-for="g in groups" :key="g.label" class="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 sm:grid-cols-[13rem_1fr_6rem]">
                <span>{{ g.label }} <span class="text-soft">({{ g.count }}, won {{ g.wins }})</span></span>
                <span class="order-3 col-span-2 h-3 overflow-hidden rounded-full bg-raised sm:order-none sm:col-span-1" aria-hidden="true"><span class="block h-full rounded-r" :class="g.net < 0 ? 'bg-loss' : 'bg-good'" :style="{ width: `${g.width}%` }" /></span>
                <span class="text-right font-semibold" :class="g.net < 0 ? 'text-loss' : 'text-good'">{{ rupees(g.net, true) }}</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section v-if="best" class="mt-12">
        <h2 class="!text-2xl sm:!text-3xl">What’s working</h2>
        <p class="lead mt-3">{{ best.name }}: {{ best.count }} so far, {{ rupees(best.net, true) }} after charges. Do more of what you did there, and check it still holds next month.</p>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import AccountChart from '~/components/tools/AccountChart.vue'
import ToolStats from '~/components/tools/ToolStats.vue'
import { GOAL, HABITS, breakdown, discipline, habit, leaksIn, progress, strength, type Dimension, type Focus } from '~/lib/coach'
import { netOf, review, type Limits, type Trade } from '~/lib/options'
import { rupees } from '~/composables/useOption'

const props = defineProps<{ trades: Trade[]; limits: Limits; guess: string; focus: Focus | null }>()
defineEmits<{ guess: [id: string]; focus: [id: string | null]; example: [] }>()
const LEAST = 5
const SPLITS: Record<Dimension, string> = { hour: 'Hour', day: 'Day', why: 'Reason', mood: 'Feeling', side: 'Buying or selling' }
const nice = (day: string) => new Date(`${day}T00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })

const leaks = computed(() => leaksIn(props.trades, props.limits))
const top = computed(() => leaks.value[0])
const r = computed(() => review(props.trades)), d = computed(() => discipline(props.trades, props.limits)), best = computed(() => strength(props.trades))
const steps = computed(() => (props.focus ? progress(props.trades, props.limits, props.focus) : null))
const status = computed(() => {
  const s = steps.value!, n = s.kept.length
  if (!n) return 'Log your next trade, and we’ll mark it here.'
  if (s.done) return `You kept your rule ${s.good} times out of ${GOAL}. ${s.good >= 9 ? 'That’s a habit. Pick the next one.' : s.good >= 6 ? 'Better. Try ten more.' : 'It’s a hard one. Try ten more, at a smaller size.'}`
  return `Kept on ${s.good} of ${n} ${n === 1 ? 'trade' : 'trades'} so far.`
})
const low = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)
const compare = computed(() => {
  const t = top.value, said = props.guess, g = leaks.value.find((l) => l.id === said)
  if (!t) return `None of your ${props.trades.length} trades show a habit that’s costing money. Keep logging, above all on a bad week.`
  const body = t.cost ? `${t.trades.length} of your ${props.trades.length} trades` : `It happened ${t.trades.length} times`
  if (said === 'unsure') return `${body}${t.cost ? ' are behind it' : ''}. Now you know where to look.`
  if (said === t.id) return 'It’s what you said, and your trades agree. Knowing it is half the work.'
  if (g) return `You said “${low(g.name)}”. ${g.cost ? `That cost ${rupees(g.cost)}, so it’s real, but` : 'It’s there, but'} this one hurts more.`
  return `You said “${low(HABITS[said]?.name ?? said)}”. Your trades don’t show that costing you money. They point here instead.`
})
const stats = computed(() => [
  { label: 'Total, after charges', value: rupees(r.value.net, true), bad: r.value.net < 0 },
  { label: `Trades that kept your rules, ${d.value.clean} of ${d.value.count}`, value: `${Math.round(d.value.score * 100)}%`, bad: d.value.score < 0.5 },
  { label: r.value.avgWin && r.value.avgLoss ? `Trades you won. You need ${Math.ceil(r.value.needRate * 100)}% to break even` : 'Trades you won', value: `${Math.round(r.value.winRate * 100)}%`, bad: r.value.winRate < r.value.needRate },
  { label: 'Paid in charges', value: rupees(r.value.costs), bad: true },
])
const lines = computed(() => [
  { name: 'What happened', short: 'happened', color: '#8094ff', values: d.value.actual },
  { name: 'Without the trades that broke your rules', short: 'without them', color: '#10a08f', values: d.value.kept },
])
const by = ref<Dimension>('hour')
const groups = computed(() => {
  const list = breakdown(props.trades, by.value), most = Math.max(1, ...list.map((g) => Math.abs(g.net)))
  return list.map((g) => ({ ...g, width: Math.round(Math.max(2, (Math.abs(g.net) / most) * 100)) }))
})
</script>
