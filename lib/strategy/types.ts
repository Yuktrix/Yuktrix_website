export type Candle = [open: number, high: number, low: number, close: number]
/** good = where you get in or out on purpose. bad = the stop, or danger. note = something to notice. */
export type Tone = 'good' | 'bad' | 'note'
export type Mark =
  | { type: 'zone'; from: number; to: number; low: number; high: number; tone: Tone; label: string }
  | { type: 'level'; from: number; to: number; y: number; tone: Tone; label: string }
  | { type: 'point'; at: number; y: number; tone: Tone; label: string }
export interface Step { upto: number; title: string; text: string; marks: Mark[] }
export interface Line { name: string; values: (number | null)[] }
/** Everything the laptop needs to draw one moment. `old` marks were made earlier: still there, but faint and unnamed. */
export interface View { id: string; candles: Candle[]; lines: Line[]; upto: number; marks: Mark[]; old: Mark[] }
export interface Plan { window: string; chart: string; setup: string[]; entry: string; buy: string; stop: string; target: string; timeExit: string; skip: string[] }
export interface Lesson {
  slug: string; group: string; name: string; alsoCalled: string; short: string; seo: { title: string; description: string }
  idea: string; analogy: string; why: string; evidence: string
  candles: Candle[]; lines: Line[]; steps: Step[]; plan: Plan
  fails: string[]; emotion: string; follows: string[]; decides: string[]
  quiz: { q: string; options: string[]; answer: number; why: string }
}
export interface Card { slug: string; group: string; name: string; short: string; candles: Candle[]; tell: number }

export const markKey = (m: Mark) => (m.type === 'point' ? `p${m.at}:${m.y}` : m.type === 'level' ? `l${m.from}:${m.y}` : `z${m.from}:${m.low}:${m.high}`)
export const ends = (m: Mark) => (m.type === 'point' ? [m.at, m.at] as const : [m.from, m.to] as const)
export const heights = (m: Mark) => (m.type === 'zone' ? [m.low, m.high] : [m.y])

export function viewOf(l: Pick<Lesson, 'slug' | 'candles' | 'lines' | 'steps'>, step: number): View {
  const s = l.steps[step]!, now = new Set(s.marks.map(markKey)), old = new Map<string, Mark>()
  for (const past of l.steps.slice(0, step)) for (const m of past.marks) if (!now.has(markKey(m))) old.set(markKey(m), m)
  return { id: `${l.slug}:${step}`, candles: l.candles, lines: l.lines, upto: s.upto, marks: s.marks, old: [...old.values()].slice(-3) }
}

/** Colours for lines such as moving averages, in order. */
export const LINES = ['#ffffff', '#a998ff', '#ffc2dd']

/** Which columns and prices have to fit on the screen. Two columns always stay empty on the right, for marks. */
export function frameOf(v: View) {
  const seen = v.candles.slice(0, v.upto), marks = [...v.marks, ...v.old]
  const columns = Math.max(12, v.upto + 2, ...marks.map((m) => ends(m)[1] + 1.5))
  const ys = [...seen.flatMap((c) => [c[1], c[2]]), ...marks.flatMap(heights), ...v.lines.flatMap((l) => l.values.slice(0, v.upto).filter((n): n is number => n !== null))]
  const low = Math.min(...ys), high = Math.max(...ys), room = Math.max(8, high - low), mid = (low + high) / 2
  return { columns, low: mid - room / 2, high: mid + room / 2 }
}
