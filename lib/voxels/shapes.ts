/**
 * Every 3D object on the site is made from the same 1,600 blocks.
 * A shape is a pure function that says where block `i` sits at time `t`.
 * Because the blocks are shared, any shape can morph into any other.
 */

export const COUNT = 1600
const SIDE = 40

export interface Block {
  x: number; y: number; z: number
  sx: number; sy: number; sz: number
  /** Position on the colour ramp: 0 = deep, 0.5 = aqua, 1 = coral */
  c: number
}
export interface Pointer { x: number; z: number; power: number }
export interface Shape {
  place: (i: number, t: number, o: Block, p: Pointer) => void
  rx: number
  ry: number
  scale?: number
  /** Height of the ground it stands on */
  floor?: number
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const seeded = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0
  let r = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
  return ((r ^ (r >>> 14)) >>> 0) / 4294967296
}

const cube = (o: Block, s: number) => { o.sx = o.sy = o.sz = s }
const hide = (o: Block) => { o.sx = o.sy = o.sz = 0 }
/** One tile in a neat stack of height `h`. The top tile is cut to fit, so stacks grow smoothly. */
const tile = (o: Block, level: number, base: number, h: number, thick: number, width: number) => {
  const tall = Math.min(thick, h - level * thick)
  o.y = base + Math.min(h, level * thick + tall / 2)
  if (tall < 0.012) return hide(o)
  o.sx = o.sz = width; o.sy = tall * 0.9
}
const gu = (i: number) => ((i % SIDE) + 0.5) / SIDE * 2 - 1
const gv = (i: number) => (Math.floor(i / SIDE) + 0.5) / SIDE * 2 - 1

/** Monte Carlo paths, computed once */
const PATHS = (() => {
  const r = seeded(5)
  return Array.from({ length: SIDE }, () => {
    let y = 0
    return Array.from({ length: SIDE }, (_, s) => (s ? (y += (r() - 0.47) * 0.36) : 0))
  }).sort((a, b) => a[SIDE - 1]! - b[SIDE - 1]!)
})()

const price = (n: number) => 0.85 * Math.sin(n * 0.31) + 0.5 * Math.sin(n * 0.83 + 1) + 0.24 * Math.sin(n * 2.1)

/** Hub and spokes for the AI agent network */
const NODES = Array.from({ length: 14 }, (_, k) => {
  const y = 1 - ((k + 0.5) / 14) * 2, r = Math.sqrt(1 - y * y), a = k * 2.39996
  return [Math.cos(a) * r * 2.7, y * 2.3, Math.sin(a) * r * 2.7] as const
})

export const SHAPES = {
  /** Implied volatility across strike and expiry */
  surface: {
    rx: 0.42, ry: -0.62, scale: 0.84,
    place(i, t, o, p) {
      const u = gu(i), v = gv(i)
      o.x = u * 3.5; o.z = v * 3.5
      const smile = 0.32 + 1.15 * u * u - 0.36 * u
      const swell = 0.11 * Math.sin(u * 5 + t * 0.9) + 0.09 * Math.sin(v * 6 - t * 0.7 + u * 2)
      const d = (o.x - p.x) ** 2 + (o.z - p.z) ** 2
      const shock = p.power * 1.25 * Math.exp(-d / 0.55)
      const h = Math.max(0.08, smile * (1.12 - 0.5 * v) + swell + 0.12 + shock)
      o.sx = o.sz = 0.15; o.sy = h; o.y = -1.2 + h / 2
      o.c = clamp(h / 2.35 + shock * 0.25)
    },
  },
  hill: {
    rx: 0.45, ry: -0.5, scale: 0.95,
    place(i, t, o, p) {
      const u = gu(i), v = gv(i)
      o.x = u * 3; o.z = v * 3
      const d = (o.x - p.x) ** 2 + (o.z - p.z) ** 2
      const h = 0.07 + 2.7 * Math.exp(-(u * u + v * v) * 4) * (1 + 0.05 * Math.sin(t * 1.4 + u * 6)) + p.power * 0.6 * Math.exp(-d / 0.4)
      o.sx = o.sz = 0.13; o.sy = h; o.y = -1.3 + h / 2
      o.c = clamp(h / 2.6)
    },
  },
  /** Monte Carlo fan of possible outcomes */
  fan: {
    rx: 0.2, ry: -0.5, scale: 1.08,
    place(i, t, o) {
      const path = Math.floor(i / SIDE), step = i % SIDE, q = step / (SIDE - 1)
      o.x = (q * 2 - 1) * 3.1
      o.y = PATHS[path]![step]! * 0.95 - 0.2 + Math.sin(t * 0.8 + path) * 0.04 * q
      o.z = (path / (SIDE - 1) - 0.5) * 3.2 * (0.08 + 0.92 * q)
      const mid = path === 20
      o.sx = 0.17; o.sy = o.sz = mid ? 0.17 : 0.055
      o.c = mid ? 1 : 0.2 + 0.42 * (path / SIDE)
    },
  },
  /** A live, scrolling candle chart */
  candles: {
    rx: 0.2, ry: -0.45, scale: 1.12, floor: -2.0,
    place(i, t, o) {
      const k = Math.floor(i / 100), level = i % 100
      const run = t * 0.4, first = Math.floor(run), n = k + first, slot = k - (run - first)
      const a = price(n) * 1.15, b = price(n + 1) * 1.15, lo = Math.min(a, b), h = Math.max(0.1, Math.abs(a - b))
      // Candles shrink away at one end and grow in at the other.
      const edge = clamp(Math.min(slot + 1, 15 - slot))
      o.x = (slot - 7) * 0.4; o.y = lo; o.z = 0; o.c = b >= a ? 0.5 : 1
      if (edge < 0.3) return hide(o)
      if (level < 99) return tile(o, level, lo, h * edge, 0.12, 0.31 * edge)
      const tail = 0.18 + 0.14 * Math.abs(Math.sin(n * 1.7))
      o.y = lo + h / 2; o.sx = o.sz = 0.05 * edge; o.sy = (h + tail * 2) * edge
    },
  },
  helix: {
    rx: 0.2, ry: -0.4,
    place(i, t, o) {
      if (i < 640) {
        const q = (i >> 1) / 319, a = q * 13 + t * 0.5 + (i & 1 ? Math.PI : 0)
        o.x = (q * 2 - 1) * 3.2; o.y = Math.cos(a) * 1.15; o.z = Math.sin(a) * 1.15
        cube(o, 0.17); o.c = i & 1 ? 0.2 : 0.5
      } else {
        const k = i - 640, rung = Math.floor(k / 40), q = (rung + 0.5) / 24, w = (k % 40) / 39 * 2 - 1
        const a = q * 13 + t * 0.5
        o.x = (q * 2 - 1) * 3.2; o.y = Math.cos(a) * 1.1 * w; o.z = Math.sin(a) * 1.1 * w
        cube(o, 0.06); o.c = 0.35
      }
    },
  },
  /** One agent in the middle, messages flowing to every system */
  network: {
    rx: 0.2, ry: -0.3,
    place(i, t, o) {
      if (i < 216) {
        const s = 0.185
        o.x = (i % 6 - 2.5) * s; o.y = (Math.floor(i / 6) % 6 - 2.5) * s; o.z = (Math.floor(i / 36) - 2.5) * s
        cube(o, s * 0.94); o.c = 1
      } else if (i < 594) {
        const k = i - 216, n = NODES[Math.floor(k / 27)]!, j = k % 27, s = 0.15
        const bob = Math.sin(t * 0.9 + Math.floor(k / 27)) * 0.08
        o.x = n[0] + (j % 3 - 1) * s; o.y = n[1] + (Math.floor(j / 3) % 3 - 1) * s + bob; o.z = n[2] + (Math.floor(j / 9) - 1) * s
        cube(o, s * 0.92); o.c = 0.5
      } else if (i < 1014) {
        const k = i - 594, id = k % 14, n = NODES[id]!
        const q = ((Math.floor(k / 14) / 30) + t * 0.05 * (id & 1 ? 1 : -1) + 10) % 1
        const w = 0.24 + q * 0.68
        o.x = n[0] * w; o.y = n[1] * w; o.z = n[2] * w
        cube(o, 0.05); o.c = id % 3 ? 0.42 : 1
      } else hide(o)
    },
  },
  /** A dashboard you could walk around */
  towers: {
    rx: 0.46, ry: -0.65, scale: 0.98, floor: -1.5,
    place(i, t, o, p) {
      if (i >= 1584) return hide(o)
      const k = Math.floor(i / 44), level = i % 44, gx = k % 6, gz = Math.floor(k / 6)
      o.x = (gx - 2.5) * 0.74; o.z = (gz - 2.5) * 0.74
      const d = (o.x - p.x) ** 2 + (o.z - p.z) ** 2
      const h = 0.55 + 0.24 * (gx + 5 - gz) + 0.16 * Math.sin(gx * 2.1 + gz * 1.3) + 0.1 * Math.sin(t * 0.8 + gx * 0.7 - gz * 0.7) + p.power * 0.5 * Math.exp(-d / 0.6)
      tile(o, level, -1.5, h, 0.12, 0.58)
      o.c = 0.1 + 0.4 * clamp((level * 0.12) / 2.9)
    },
  },
  /** Four departments, stacked in step */
  slabs: {
    rx: 0.46, ry: -0.7, scale: 0.96,
    place(i, t, o, p) {
      const l = Math.floor(i / 400), k = i % 400, gx = k % 20, gz = Math.floor(k / 20)
      o.x = (gx - 9.5) * 0.24; o.z = (gz - 9.5) * 0.24
      const d = (o.x - p.x) ** 2 + (o.z - p.z) ** 2
      const ripple = 0.035 * Math.sin(gx * 0.5 + gz * 0.35 + t * 1.2 + l)
      o.y = (l - 1.5) * (0.92 + 0.1 * Math.sin(t * 0.7)) + ripple - p.power * 0.4 * Math.exp(-d / 0.7)
      o.sx = o.sz = 0.215; o.sy = 0.15
      o.c = [0.08, 0.24, 0.4, 0.52][l]!
    },
  },
  /** One system */
  block: {
    rx: 0.4, ry: -0.62, scale: 1.05,
    place(i, t, o) {
      const x = i % 16, y = Math.floor(i / 16) % 10, z = Math.floor(i / 160)
      const loose = 1.03 + 0.03 * Math.sin(t * 0.8)
      o.x = (x - 7.5) * 0.29 * loose; o.y = (y - 4.5) * 0.29 * loose; o.z = (z - 4.5) * 0.29 * loose
      cube(o, 0.27); o.c = 0.18 + 0.34 * (y / 9)
    },
  },
  page: {
    rx: 0.08, ry: -0.5,
    place(i, t, o) {
      const ix = i % SIDE, iy = Math.floor(i / SIDE), row = iy >> 2
      const text = iy % 4 < 2 && iy > 1 && ix > 3 && ix < 34 - ((row * 7) % 9)
      const lit = row === 1 + (Math.floor(t * 0.5) % 8)
      o.x = (ix - 19.5) * 0.088; o.y = (19.5 - iy) * 0.11
      o.sx = 0.087; o.sy = 0.109
      o.sz = text ? 0.16 : 0.06; o.z = text ? 0.08 : 0
      o.c = text ? (lit ? 1 : 0.55) : 0.06
    },
  },
  phone: {
    rx: 0.1, ry: -0.55,
    place(i, t, o) {
      const ix = i % 24, iy = Math.floor(i / 24)
      if (iy >= 48) return hide(o)
      const edge = ix < 1 || ix > 22 || iy < 1 || iy > 46
      const card = ix > 3 && ix < 20 && [1, 2, 3].some((k) => iy > k * 9 - 4 && iy < k * 9 + 2)
      const button = ix > 3 && ix < 20 && iy > 36 && iy < 43
      o.x = (ix - 11.5) * 0.1; o.y = (23.5 - iy) * 0.1
      o.sx = o.sy = 0.099; o.sz = edge ? 0.22 : card ? 0.18 : button ? 0.24 + 0.05 * Math.sin(t * 2) : 0.1
      o.z = o.sz / 2
      o.c = button ? 1 : edge ? 0.35 : card ? 0.55 : 0.03
    },
  },
  sphere: {
    rx: 0.2, ry: -0.3,
    place(i, t, o) {
      if (i < 216) {
        const s = 0.2
        o.x = (i % 6 - 2.5) * s; o.y = (Math.floor(i / 6) % 6 - 2.5) * s; o.z = (Math.floor(i / 36) - 2.5) * s
        cube(o, s * 0.95); o.c = 1
      } else {
        const k = i - 216, y = 1 - ((k + 0.5) / 1384) * 2, r = Math.sqrt(1 - y * y), a = k * 2.39996 + t * 0.12
        const R = 2.3
        o.x = Math.cos(a) * r * R; o.y = y * R; o.z = Math.sin(a) * r * R
        cube(o, 0.085); o.c = 0.3 + 0.25 * y
      }
    },
  },
  funnel: {
    rx: 0.3, ry: -0.3,
    place(i, t, o) {
      const q = (i / COUNT + t * 0.025) % 1, a = i * 2.39996, r = 0.28 + 2.5 * (1 - q) ** 1.7
      o.x = Math.cos(a) * r; o.z = Math.sin(a) * r; o.y = 2 - 4 * q
      cube(o, 0.115 * clamp(q * 14) * clamp((1 - q) * 14)); o.c = q > 0.72 ? 1 : 0.25 + 0.35 * q
    },
  },
  wave: {
    rx: 0.42, ry: -0.6, scale: 0.92,
    place(i, t, o, p) {
      const u = gu(i), v = gv(i)
      o.x = u * 3.1; o.z = v * 3.1
      const d = (o.x - p.x) ** 2 + (o.z - p.z) ** 2
      const y = 0.62 * Math.sin(u * 2.6 + t * 0.8) + 0.45 * Math.cos(v * 3 - t * 0.5) + p.power * 0.8 * Math.exp(-d / 0.5)
      o.y = y; cube(o, 0.115); o.c = clamp(0.45 + y * 0.48)
    },
  },
  loop: {
    rx: 0.75, ry: -0.3,
    place(i, t, o) {
      const m = Math.floor(i / 20), a = (m / 80) * Math.PI * 2, b = ((i % 20) / 20) * Math.PI * 2 + a * 2
      const R = 2.1 + Math.cos(b) * 0.72
      o.x = Math.cos(a) * R; o.z = Math.sin(a) * R; o.y = Math.sin(b) * 0.72
      const lead = ((a - t * 0.7) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2)
      const hot = lead > Math.PI * 1.7
      cube(o, hot ? 0.16 : 0.11); o.c = hot ? 1 : 0.22 + 0.3 * (Math.sin(b) * 0.5 + 0.5)
    },
  },
} satisfies Record<string, Shape>

export type ShapeName = keyof typeof SHAPES

/** Each shape's blocks in left-to-right, bottom-to-top order, so a morph moves neighbours together. */
const orders = new Map<ShapeName, Uint16Array>()
export function orderOf(name: ShapeName) {
  let order = orders.get(name)
  if (!order) {
    const o: Block = { x: 0, y: 0, z: 0, sx: 0, sy: 0, sz: 0, c: 0 }, off = { x: 0, z: 0, power: 0 }
    const at = Array.from({ length: COUNT }, (_, i) => { SHAPES[name].place(i, 0, o, off); return { i, x: o.x, y: o.y } })
    at.sort((a, b) => a.x - b.x)
    for (let s = 0; s < COUNT; s += SIDE) at.splice(s, SIDE, ...at.slice(s, s + SIDE).sort((a, b) => a.y - b.y))
    orders.set(name, order = Uint16Array.from(at, (b) => b.i))
  }
  return order
}
