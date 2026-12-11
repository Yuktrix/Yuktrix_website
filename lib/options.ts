/**
 * Options arithmetic for the free tools. Black-Scholes with no interest, on a trading clock:
 * a day is the 375 minutes the market is open, and a year is 252 of those days.
 */
export type Kind = 'CE' | 'PE'
export type Side = 'buy' | 'sell'
export type Exchange = 'NSE' | 'BSE'

export const DAY = 375, YEAR = 252 * DAY
export const OPEN = 9 * 60 + 15, CLOSE = 15 * 60 + 30

/** Lot sizes last checked on 11 December 2026. `spot` is only an example to start from. */
export const INDEXES = [
  { id: 'nifty', name: 'Nifty 50', lot: 65, step: 50, spot: 25000, exchange: 'NSE' },
  { id: 'banknifty', name: 'Bank Nifty', lot: 30, step: 100, spot: 57000, exchange: 'NSE' },
  { id: 'finnifty', name: 'Fin Nifty', lot: 60, step: 50, spot: 27000, exchange: 'NSE' },
  { id: 'midcap', name: 'Midcap Select', lot: 120, step: 25, spot: 13500, exchange: 'NSE' },
  { id: 'sensex', name: 'Sensex', lot: 20, step: 100, spot: 82000, exchange: 'BSE' },
  { id: 'bankex', name: 'Bankex', lot: 30, step: 100, spot: 64000, exchange: 'BSE' },
] as const satisfies readonly { id: string; name: string; lot: number; step: number; spot: number; exchange: Exchange }[]
export type IndexId = (typeof INDEXES)[number]['id']
export const findIndex = (id: IndexId) => INDEXES.find((i) => i.id === id)!

/* ---------- Pricing ---------- */
const bell = (x: number) => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI)
/** Normal distribution. Accurate to about seven decimal places (Abramowitz and Stegun 26.2.17). */
export const normal = (x: number) => {
  const k = 1 / (1 + 0.2316419 * Math.abs(x))
  const tail = bell(x) * k * (0.319381530 + k * (-0.356563782 + k * (1.781477937 + k * (-1.821255978 + k * 1.330274429))))
  return x >= 0 ? 1 - tail : tail
}
const intrinsic = (kind: Kind, spot: number, strike: number) => Math.max(0, kind === 'CE' ? spot - strike : strike - spot)

/** Fair price with `minutes` of market time left and volatility `iv` (0.14 = 14%). */
export function price(kind: Kind, spot: number, strike: number, minutes: number, iv: number) {
  const sd = iv * Math.sqrt(Math.max(0, minutes) / YEAR)
  if (sd < 1e-9 || spot <= 0) return intrinsic(kind, spot, strike)
  const d1 = Math.log(spot / strike) / sd + sd / 2, d2 = d1 - sd
  return kind === 'CE' ? spot * normal(d1) - strike * normal(d2) : strike * normal(-d2) - spot * normal(-d1)
}

/** The volatility a premium implies, or null if no sensible volatility explains it. */
export function impliedVol(kind: Kind, premium: number, spot: number, strike: number, minutes: number) {
  let lo = 0.005, hi = 4
  if (premium <= price(kind, spot, strike, minutes, lo) || premium >= price(kind, spot, strike, minutes, hi)) return null
  for (let n = 0; n < 60; n++) {
    const mid = (lo + hi) / 2
    if (price(kind, spot, strike, minutes, mid) < premium) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}

export const delta = (kind: Kind, spot: number, strike: number, minutes: number, iv: number) =>
  (price(kind, spot * 1.0005, strike, minutes, iv) - price(kind, spot * 0.9995, strike, minutes, iv)) / (spot * 0.001)

/** One standard move, in points: about two times in three the index stays within this. */
export const usualMove = (spot: number, iv: number, minutes: number) => spot * iv * Math.sqrt(minutes / YEAR)

/** Chance the index reaches `strike` at any time before expiry, if it moves as much as `iv` says. */
export function touchChance(spot: number, strike: number, minutes: number, iv: number) {
  const sd = iv * Math.sqrt(minutes / YEAR), b = Math.log(strike / spot)
  if (b === 0) return 1
  if (sd < 1e-9) return 0
  const drift = -sd * sd / 2, s = Math.sign(b), pull = Math.exp((2 * drift * b) / (sd * sd))
  return Math.min(1, normal((-s * b + s * drift) / sd) + pull * normal((-s * b - s * drift) / sd))
}
/** Chance the option finishes in the money. */
export const finishChance = (kind: Kind, spot: number, strike: number, minutes: number, iv: number) => {
  const sd = iv * Math.sqrt(minutes / YEAR)
  if (sd < 1e-9) return intrinsic(kind, spot, strike) > 0 ? 1 : 0
  const d2 = Math.log(spot / strike) / sd - sd / 2
  return kind === 'CE' ? normal(d2) : normal(-d2)
}

/* ---------- Charges ---------- */
/** Options charges for a discount broker. Last checked against Zerodha's list on 11 December 2026. */
export const RATES = {
  brokerage: 20, // per order
  stt: 0.0015, // of the premium, on the sell side
  exchange: { NSE: 0.0003553, BSE: 0.000325 }, // of the premium, both sides
  sebi: 0.000001, // both sides
  stamp: 0.00003, // buy side
  gst: 0.18, // on brokerage, exchange and SEBI charges
}
export function charges(buy: number, sell: number, qty: number, exchange: Exchange = 'NSE', brokerage = RATES.brokerage, orders = 2) {
  const bought = buy * qty, sold = sell * qty
  const broker = brokerage * orders, stt = RATES.stt * sold, txn = RATES.exchange[exchange] * (bought + sold), sebi = RATES.sebi * (bought + sold)
  const gst = RATES.gst * (broker + txn + sebi), stamp = RATES.stamp * bought
  return { broker, stt, txn, sebi, gst, stamp, total: broker + stt + txn + sebi + gst + stamp }
}

/** Finds x between lo and hi where a rising function f reaches zero, or null if it doesn't. */
const solve = (f: (x: number) => number, lo: number, hi: number) => {
  if (f(lo) > 0) return lo
  if (f(hi) < 0) return null
  for (let n = 0; n < 60; n++) {
    const mid = (lo + hi) / 2
    if (f(mid) < 0) lo = mid
    else hi = mid
  }
  return hi
}

/* ---------- Buyer ---------- */
export interface Position { kind: Kind; spot: number; strike: number; premium: number; minutes: number; qty: number; exchange: Exchange }

/** Exit premium at which a buyer has paid every charge and made nothing. */
export const evenExit = (p: Position) => solve((x) => (x - p.premium) * p.qty - charges(p.premium, x, p.qty, p.exchange).total, p.premium * 0.5, p.premium * 3 + 100)!

/** Points the index must move in the buyer's favour, after holding this long, just to break even. */
export function pointsNeeded(p: Position, iv: number, hold: number) {
  const exit = evenExit(p), way = p.kind === 'CE' ? 1 : -1
  return solve((m) => price(p.kind, p.spot + way * m, p.strike, p.minutes - hold, iv) - exit, -p.spot * 0.05, p.spot * 0.2)
}
/** Profit or loss after charges if the index moves `points` in the buyer's favour over `hold` minutes. */
export function buyerResult(p: Position, iv: number, points: number, hold: number) {
  const exit = price(p.kind, p.spot + (p.kind === 'CE' ? points : -points), p.strike, p.minutes - hold, iv)
  return (exit - p.premium) * p.qty - charges(p.premium, exit, p.qty, p.exchange).total
}

/* ---------- Seller ---------- */
export interface Hedge { strike: number; premium: number }
/** What a seller is left with if the index jumps against them right now and volatility rises by a fifth. */
export function sellerShock(p: Position, iv: number, pct: number, hedge?: Hedge) {
  const spot = p.spot * (1 + (p.kind === 'CE' ? pct : -pct) / 100), scared = pct ? iv * 1.2 : iv
  const back = price(p.kind, spot, p.strike, p.minutes, scared)
  let net = (p.premium - back) * p.qty - charges(back, p.premium, p.qty, p.exchange).total
  if (hedge) {
    const out = price(p.kind, spot, hedge.strike, p.minutes, impliedVol(p.kind, hedge.premium, p.spot, hedge.strike, p.minutes) ?? scared)
    net += (out - hedge.premium) * p.qty - charges(hedge.premium, out, p.qty, p.exchange).total
  }
  return net
}
/** The most a seller can make: the option expires worthless. One order, no buy-back. */
export const sellerBest = (p: Position, hedge?: Hedge) =>
  p.premium * p.qty - charges(0, p.premium, p.qty, p.exchange, RATES.brokerage, 1).total
  - (hedge ? hedge.premium * p.qty + charges(hedge.premium, 0, p.qty, p.exchange, RATES.brokerage, 1).total : 0)

/* ---------- Position size ---------- */
export function lotsFor(capital: number, riskPct: number, entry: number, stop: number, lot: number) {
  const budget = (capital * riskPct) / 100
  const perLot = Math.abs(entry - stop) * lot + charges(entry, stop, lot).total
  return { budget, perLot, lots: Math.floor(budget / perLot) }
}

/* ---------- Payoff ---------- */
export interface Leg { side: Side; kind: Kind; strike: number; premium: number; lots: number }
const sign = (l: Leg) => (l.side === 'buy' ? 1 : -1)
export const payoffAt = (legs: Leg[], lot: number, spot: number) =>
  legs.reduce((sum, l) => sum + sign(l) * (intrinsic(l.kind, spot, l.strike) - l.premium) * l.lots * lot, 0)

export function payoffSummary(legs: Leg[], lot: number, spot: number) {
  const ends = legs.reduce((s, l) => s + (l.kind === 'CE' ? sign(l) * l.lots : 0), 0)
  const far = Math.max(spot, ...legs.map((l) => l.strike)) * 2
  const points = [0, ...new Set(legs.map((l) => l.strike)), far].sort((a, b) => a - b)
  const values = points.map((s) => payoffAt(legs, lot, s))
  const evens: number[] = []
  for (let k = 1; k < points.length; k++) {
    const a = values[k - 1]!, b = values[k]!
    if (a === 0 && k > 1) evens.push(points[k - 1]!)
    else if (a * b < 0) evens.push(points[k - 1]! + ((points[k]! - points[k - 1]!) * -a) / (b - a))
  }
  return {
    best: ends > 0 ? Infinity : Math.max(...values),
    worst: ends < 0 ? -Infinity : Math.min(...values),
    evens,
    /** Is the worst case a fall to zero, rather than a real cap? */
    fallRisk: legs.reduce((s, l) => s + (l.kind === 'PE' ? sign(l) * l.lots : 0), 0) < 0,
  }
}
/** Likely value today, before charges, if every option keeps the same volatility. */
export const valueNow = (legs: Leg[], lot: number, spot: number, minutes: number, iv: number) =>
  legs.reduce((sum, l) => sum + sign(l) * (price(l.kind, spot, l.strike, minutes, iv) - l.premium) * l.lots * lot, 0)

/* ---------- Journal ---------- */
export interface Trade { id: string; day: string; time: string; name: string; side: Side; entry: number; exit: number; qty: number; why: string; note: string; stop?: number; mood?: string; slips?: string[] }
export const PLANNED = 'It was in my plan'
export const netOf = (t: Trade) => {
  const [buy, sell] = t.side === 'buy' ? [t.entry, t.exit] : [t.exit, t.entry]
  return (sell - buy) * t.qty - charges(buy, sell, t.qty).total
}
export function review(trades: Trade[]) {
  const nets = trades.map(netOf), sum = (a: number[]) => a.reduce((x, y) => x + y, 0)
  const wins = nets.filter((n) => n > 0), losses = nets.filter((n) => n <= 0)
  const avgWin = wins.length ? sum(wins) / wins.length : 0, avgLoss = losses.length ? -sum(losses) / losses.length : 0
  const loose = trades.filter((t) => t.why !== PLANNED).map(netOf)
  const hours = new Map<number, number>()
  trades.forEach((t, k) => { const h = Number(t.time.slice(0, 2)); hours.set(h, (hours.get(h) ?? 0) + nets[k]!) })
  let run = 0
  return {
    count: trades.length, net: sum(nets), winRate: trades.length ? wins.length / trades.length : 0, avgWin, avgLoss,
    needRate: avgWin + avgLoss ? avgLoss / (avgWin + avgLoss) : 0,
    each: trades.length ? sum(nets) / trades.length : 0,
    costs: sum(trades.map((t) => (t.side === 'buy' ? charges(t.entry, t.exit, t.qty) : charges(t.exit, t.entry, t.qty)).total)),
    looseCount: loose.length, looseNet: sum(loose),
    hours: [...hours].map(([hour, net]) => ({ hour, net })).sort((a, b) => a.hour - b.hour),
    curve: nets.map((n) => (run += n)),
  }
}
export interface Limits { loss: number; trades: number; streak: number }
/** Is it time to stop for the day? `today` is in the order the trades happened. */
export function dayStatus(today: Trade[], limits: Limits) {
  const nets = today.map(netOf), net = nets.reduce((a, b) => a + b, 0)
  let streak = 0
  for (let k = nets.length - 1; k >= 0 && nets[k]! <= 0; k--) streak++
  const reason = net <= -limits.loss ? 'loss' : streak >= limits.streak ? 'streak' : today.length >= limits.trades ? 'trades' : ''
  const near = net <= -limits.loss * 0.6 || (streak > 0 && streak >= limits.streak - 1) || today.length >= limits.trades - 1
  return { net, streak, left: Math.max(0, limits.loss + net), tradesLeft: Math.max(0, limits.trades - today.length), state: reason ? 'stop' as const : near && today.length ? 'slow' as const : 'go' as const, reason }
}
