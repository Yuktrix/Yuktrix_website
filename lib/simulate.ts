/** Small, pure models behind the interactive tools. No real market data is used. */

export const seeded = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0
  let r = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
  return ((r ^ (r >>> 14)) >>> 0) / 4294967296
}

/* ---------- Stress test ---------- */
export interface Run { path: number[]; brokeAt: number }
export interface StressResult { runs: Run[]; broke: number; streak: number; evenWin: number; edge: number }

const TRADES = 200, RUNS = 1000, FALL = 0.3

/** Replays 200 trades a thousand times, following wealth on a log scale. */
export function stress(winPct: number, ratio: number, riskPct: number, keep = 140): StressResult {
  const rand = seeded(7)
  const up = Math.log(1 + (riskPct / 100) * ratio), down = Math.log(1 - riskPct / 100), limit = Math.log(1 - FALL)
  const runs: Run[] = [], streaks: number[] = []
  let broke = 0
  for (let n = 0; n < RUNS; n++) {
    let wealth = 0, peak = 0, losing = 0, worst = 0, brokeAt = -1
    const path = n < keep ? [0] : null
    for (let i = 1; i <= TRADES; i++) {
      if (rand() < winPct / 100) { wealth += up; losing = 0 }
      else { wealth += down; losing++; worst = Math.max(worst, losing) }
      peak = Math.max(peak, wealth)
      if (brokeAt < 0 && wealth - peak <= limit) brokeAt = i
      path?.push(wealth)
    }
    if (brokeAt > 0) broke++
    streaks.push(worst)
    if (path) runs.push({ path, brokeAt })
  }
  streaks.sort((a, b) => a - b)
  return { runs, broke: broke / RUNS, streak: streaks[RUNS / 2]!, evenWin: 1 / (1 + ratio), edge: (winPct / 100) * ratio - (1 - winPct / 100) }
}

/**
 * Forty accounts that stand in for the thousand: run the same simulation, line the runs up
 * from mildest to worst fall, and take every 25th. So the hero and the calculator agree.
 */
export function fortyAccounts() {
  const rand = seeded(7), up = Math.log(1.026), down = Math.log(0.98)
  const all = Array.from({ length: RUNS }, () => {
    let wealth = 0, peak = 0, fall = 0
    const wins = Array.from({ length: TRADES }, () => {
      const win = rand() < 0.45
      wealth += win ? up : down
      peak = Math.max(peak, wealth); fall = Math.max(fall, peak - wealth)
      return win
    })
    return { wins, fall }
  })
  return all.sort((a, b) => a.fall - b.fall).filter((_, i) => i % 25 === 12).map((r) => r.wins)
}

export interface Account { candles: [open: number, high: number, low: number, close: number][]; end: number; fall: number; losers: number }
const EDGE = 1.3, BARS = 11
let forty: boolean[][] | undefined, shown: boolean[]
const replay = (wins: boolean[], risk: number) => {
  let money = 1
  return [1, ...wins.map((w) => (money *= w ? 1 + (risk / 100) * EDGE : 1 - risk / 100))]
}

/**
 * What a risk per trade does to forty accounts, and to the one drawn on the laptop.
 * The trades never change, only the size of the bet. So the same account can end up or down.
 */
export function account(risk: number): Account {
  if (!forty) {
    forty = fortyAccounts()
    // The laptop shows an ordinary account, with about as many wins as most: ahead at a small risk, behind at a big one.
    const ends = (w: boolean[], r: number) => replay(w, r).at(-1)!, ahead = (w: boolean[]) => replay(w, 2).filter((v) => v > 1).length
    const usual = forty.filter((w) => Math.abs(w.filter(Boolean).length - 90) <= 1 && ends(w, 2) > 1 && ends(w, 7) < 1)
    shown = usual.sort((a, b) => ahead(b) - ahead(a))[0] ?? forty[20]!
  }
  const path = replay(shown, risk)
  let peak = 1, fall = 0
  for (const v of path) { peak = Math.max(peak, v); fall = Math.max(fall, 1 - v / peak) }
  const candles = Array.from({ length: BARS }, (_, k) => {
    const part = path.slice(Math.round((k * TRADES) / BARS), Math.round(((k + 1) * TRADES) / BARS) + 1)
    return [part[0]!, Math.max(...part), Math.min(...part), part.at(-1)!] as Account['candles'][number]
  })
  return { candles, end: path.at(-1)!, fall, losers: forty.filter((w) => replay(w, risk).at(-1)! < 1).length }
}

/* ---------- Cost of manual work ---------- */
export function busywork(people: number, hours: number, cost: number) {
  const yearHours = people * hours * 50
  return { yearHours, yearly: yearHours * cost, saved: (yearHours * cost) / 2, days: Math.round(yearHours / 8) }
}

/* ---------- Strategy tester demo ---------- */
export type Rule = 'breakout' | 'cross' | 'dip'
export interface TestResult { prices: number[]; before: number[]; after: number[]; trades: { from: number; to: number }[] }

/** Two years of invented daily prices: a slow drift with calm and rough spells. */
const PRICES = (() => {
  const rand = seeded(23), out = [100]
  for (let i = 1; i < 500; i++) {
    const rough = 0.008 + 0.007 * Math.max(0, Math.sin(i / 38))
    const pull = 0.0016 * Math.sin(i / 47)
    out.push(out[i - 1]! * Math.exp(pull + 0.0002 + (rand() + rand() + rand() - 1.5) * rough * 1.6))
  }
  return out
})()
const mean = (a: number[], end: number, n: number) => {
  let s = 0
  for (let i = end - n + 1; i <= end; i++) s += a[i]!
  return s / n
}

/** Round-trip cost per trade: brokerage, taxes and slippage, as a share of the position. */
const COST = 0.0045

export function testRule(rule: Rule): TestResult {
  const p = PRICES, before = [1], after = [1], trades: TestResult['trades'] = []
  let from = -1
  for (let i = 1; i < p.length; i++) {
    const held = from >= 0
    const move = held ? p[i]! / p[i - 1]! : 1
    const b = before[i - 1]! * move
    let a = after[i - 1]! * move
    if (i > 50) {
      const hi = Math.max(...p.slice(i - 20, i)), lo = Math.min(...p.slice(i - 10, i))
      const fast = mean(p, i, 8), slow = mean(p, i, 24)
      const buy = rule === 'breakout' ? p[i]! > hi : rule === 'cross' ? fast > slow : p[i]! < slow * 0.975
      const sell = rule === 'breakout' ? p[i]! < lo : rule === 'cross' ? fast < slow : p[i]! > fast
      if (!held && buy) { from = i; a *= 1 - COST / 2 }
      else if (held && sell) { trades.push({ from, to: i }); from = -1; a *= 1 - COST / 2 }
    }
    before.push(b); after.push(a)
  }
  return { prices: p, before, after, trades }
}
