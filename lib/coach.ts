import { PLANNED, dayStatus, netOf, type Limits, type Trade } from './options'

/**
 * The trading coach. It looks at logged trades, spots habits that lose money, and says what to fix first.
 * Everything is worked out from the trades themselves. There are no predictions here.
 */
export const REASONS = [PLANNED, 'Fear of missing out', 'Winning back a loss', 'A tip from someone', 'Bored']
export const SLIPS = ['Entered too late', 'Traded too big', 'No stop-loss', 'Moved my stop', 'Held too long', 'Got out too early']
export const MOODS = ['Calm', 'Nervous', 'Greedy', 'Angry', 'Tired']
/** A trade this soon after the start of a losing one counts as chasing it. */
export const COOL_OFF = 30

interface Habit { name: string; how: string; rule: string }
export const HABITS: Record<string, Habit> = {
  revenge: { name: 'Chasing a loss', how: `You said so, or it began within ${COOL_OFF} minutes of a losing trade.`, rule: `After a losing trade, wait at least ${COOL_OFF} minutes before the next one.` },
  fomo: { name: 'Fear of missing out', how: 'You said that’s why you took them.', rule: 'If the move has left without you, let it go. Another one leaves tomorrow.' },
  tip: { name: 'Trading on tips', how: 'You said that’s why you took them.', rule: 'No trade unless you can explain it in one sentence of your own.' },
  bored: { name: 'Trading out of boredom', how: 'You said that’s why you took them.', rule: 'Nothing on your plan? Close the terminal for an hour.' },
  size: { name: 'Trading too big', how: 'You said so, or it was at least one and a half times your usual quantity.', rule: 'Keep the same quantity for the next ten trades, win or lose.' },
  stop: { name: 'Letting losses run', how: 'You said so, or it lost more than the stop you planned.', rule: 'Place your stop-loss order as you enter. Never move it further away.' },
  late: { name: 'Entering too late', how: 'You said so.', rule: 'Write your entry price down first. If the market has run past it, skip the trade.' },
  early: { name: 'Getting out too early', how: 'You said so.', rule: 'Write your target before you enter. Leave at the target or the stop, nowhere in between.' },
  limit: { name: 'Trading past your limit', how: 'You’d already hit the daily limit you set for yourself.', rule: 'When this page says stop, close your terminal.' },
}
const hourName = (h: number) => `${((h + 11) % 12) + 1} ${h < 12 ? 'am' : 'pm'}`
export const habit = (id: string): Habit => {
  if (HABITS[id]) return HABITS[id]
  const [kind, value = ''] = id.split(':')
  if (kind === 'hour') {
    const span = `${hourName(Number(value))} to ${hourName(Number(value) + 1)}`
    return { name: `Trading from ${span}`, how: 'This is the hour where you’ve lost the most.', rule: `Sit out ${span} for your next ten trades, and see if you miss it.` }
  }
  return { name: `Trading when ${value.toLowerCase()}`, how: 'You said that’s how you felt.', rule: `Feeling ${value.toLowerCase()}? Stand up and walk before you place the order.` }
}

const REASON_HABIT: Record<string, string> = { 'Fear of missing out': 'fomo', 'Winning back a loss': 'revenge', 'A tip from someone': 'tip', Bored: 'bored' }
const SLIP_HABIT: Record<string, string> = { 'Entered too late': 'late', 'Traded too big': 'size', 'No stop-loss': 'stop', 'Moved my stop': 'stop', 'Held too long': 'stop', 'Got out too early': 'early' }

const minute = (t: Trade) => Number(t.time.slice(0, 2)) * 60 + Number(t.time.slice(3, 5))
const market = (t: Trade) => (t.name.toLowerCase().match(/^[a-z ]+/)?.[0] ?? '').trim()
const total = (a: number[]) => a.reduce((x, y) => x + y, 0)
export const inOrder = (trades: Trade[]) => [...trades].sort((a, b) => `${a.day}${a.time}${a.id}`.localeCompare(`${b.day}${b.time}${b.id}`))

/** How much more a trade lost than its planned stop allowed. 0 if it kept to it. */
export const overrun = (t: Trade) => {
  if (!t.stop) return 0
  const lost = (t.side === 'buy' ? t.entry - t.exit : t.exit - t.entry) * t.qty, planned = (t.side === 'buy' ? t.entry - t.stop : t.stop - t.entry) * t.qty
  return planned > 0 && lost > planned * 1.15 ? lost - planned : 0
}

/** The habits behind each trade: the ones the trader owned up to, and the ones the numbers give away. */
export function habitsOf(trades: Trade[], limits: Limits) {
  const list = inOrder(trades), found = new Map<string, Set<string>>()
  list.forEach((t, k) => {
    const ids = new Set<string>()
    if (REASON_HABIT[t.why]) ids.add(REASON_HABIT[t.why]!)
    t.slips?.forEach((s) => { if (SLIP_HABIT[s]) ids.add(SLIP_HABIT[s]!) })
    const today = list.slice(0, k).filter((x) => x.day === t.day), before = today.at(-1)
    if (before && netOf(before) < 0 && minute(t) - minute(before) <= COOL_OFF) ids.add('revenge')
    if (today.length && dayStatus(today, limits).state === 'stop') ids.add('limit')
    const peers = list.filter((x) => x.side === t.side && market(x) === market(t)).map((x) => x.qty).sort((a, b) => a - b)
    if (peers.length >= 3 && t.qty >= 1.5 * peers[Math.floor((peers.length - 1) / 2)]!) ids.add('size')
    if (overrun(t)) ids.add('stop')
    found.set(t.id, ids)
  })
  return found
}

export interface Leak { id: string; name: string; how: string; rule: string; trades: Trade[]; cost: number }
/** What each habit has cost, most expensive first. A trade can be in more than one. */
export function leaksIn(trades: Trade[], limits: Limits): Leak[] {
  const list = inOrder(trades), found = habitsOf(list, limits), groups = new Map<string, Trade[]>()
  const put = (id: string, t: Trade) => groups.set(id, [...(groups.get(id) ?? []), t])
  for (const t of list) {
    found.get(t.id)!.forEach((id) => put(id, t))
    put(`hour:${Number(t.time.slice(0, 2))}`, t)
    if (t.mood && t.mood !== 'Calm') put(`mood:${t.mood}`, t)
  }
  const leaks = [...groups].map(([id, ts]) => {
    // If the only problem was going past the stop, only the part past the stop counts.
    const cost = -total(ts.map((t) => (id === 'stop' && !t.slips?.some((s) => SLIP_HABIT[s] === 'stop') ? -overrun(t) : netOf(t))))
    return { id, ...habit(id), trades: ts, cost: Math.max(0, cost) }
  })
  const own = leaks.filter((l) => HABITS[l.id] && (l.cost > 0 || (l.id === 'early' && l.trades.length > 1)))
  const worst = (kind: string) => leaks.filter((l) => l.id.startsWith(kind) && l.trades.length >= 3 && l.cost > 0).sort((a, b) => b.cost - a.cost).slice(0, 1)
  return [...own, ...worst('hour:'), ...worst('mood:')].sort((a, b) => b.cost - a.cost)
}

/** The share of trades that broke none of the trader's rules, and the account with and without the rest. */
export function discipline(trades: Trade[], limits: Limits) {
  const list = inOrder(trades), found = habitsOf(list, limits), clean = list.filter((t) => !found.get(t.id)!.size)
  let a = 0, b = 0
  const actual: number[] = [], kept: number[] = []
  for (const t of list) {
    const n = netOf(t)
    actual.push((a += n)); kept.push((b += found.get(t.id)!.size ? 0 : n))
  }
  return { count: list.length, clean: clean.length, score: list.length ? clean.length / list.length : 0, actual, kept }
}

export type Dimension = 'hour' | 'day' | 'why' | 'mood' | 'side'
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
export function breakdown(trades: Trade[], by: Dimension) {
  const key = (t: Trade): [string, number] => {
    if (by === 'hour') { const h = Number(t.time.slice(0, 2)); return [hourName(h), h] }
    if (by === 'day') { const d = new Date(`${t.day}T12:00`).getDay(); return [DAYS[d]!, d] }
    if (by === 'why') return [t.why, REASONS.indexOf(t.why) + 1 || 99]
    if (by === 'side') return [t.side === 'buy' ? 'Bought first' : 'Sold first', t.side === 'buy' ? 0 : 1]
    return [t.mood || 'Not noted', t.mood ? MOODS.indexOf(t.mood) : 99]
  }
  const groups = new Map<string, { label: string; order: number; nets: number[] }>()
  for (const t of trades) {
    const [label, order] = key(t), g = groups.get(label) ?? { label, order, nets: [] }
    g.nets.push(netOf(t)); groups.set(label, g)
  }
  return [...groups.values()].sort((a, b) => a.order - b.order).map(({ label, nets }) => ({ label, count: nets.length, net: total(nets), wins: nets.filter((n) => n > 0).length }))
}

/** What's going right: the best group of three trades or more, by the average trade. */
export function strength(trades: Trade[]) {
  const name: Record<Dimension, (l: string) => string> = { why: (l) => (l === PLANNED ? 'Trades that were in your plan' : ''), hour: (l) => `Trades you start in the ${l} hour`, mood: (l) => (l === 'Not noted' ? '' : `Trades you take when ${l.toLowerCase()}`), day: (l) => `Trades you take on ${l}s`, side: (l) => (l === 'Sold first' ? 'Trades where you sell options' : 'Trades where you buy options') }
  return (['why', 'mood', 'hour', 'side'] as Dimension[]).flatMap((by) => breakdown(trades, by).map((g) => ({ ...g, name: name[by](g.label) })))
    .filter((g) => g.name && g.count >= 3 && g.net > 0).sort((a, b) => b.net / b.count - a.net / a.count)[0]
}

export interface Focus { id: string; since: number }
export const GOAL = 10
/** How the trades logged since the focus began have gone. Trade ids start with the time they were logged. */
export function progress(trades: Trade[], limits: Limits, focus: Focus) {
  const found = habitsOf(trades, limits), [kind, value] = focus.id.split(':')
  const broke = (t: Trade) => (kind === 'hour' ? Number(t.time.slice(0, 2)) === Number(value) : kind === 'mood' ? t.mood === value : found.get(t.id)!.has(focus.id))
  const since = trades.filter((t) => (Number(t.id.split('-')[0]) || 0) > focus.since).sort((a, b) => a.id.localeCompare(b.id)).slice(0, GOAL)
  const kept = since.map((t) => !broke(t))
  return { kept, done: kept.length >= GOAL, good: kept.filter(Boolean).length }
}
