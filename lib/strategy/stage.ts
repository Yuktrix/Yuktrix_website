import {
  CanvasTexture, CapsuleGeometry, CatmullRomCurve3, Color, DirectionalLight, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshPhysicalMaterial,
  NeutralToneMapping, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, ShadowMaterial, SphereGeometry, TubeGeometry,
  Vector2, Vector3, WebGLRenderer, type BufferGeometry, type Material, type Object3D, type Texture,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { glossy, panel } from '../hero/parts'
import { ends, frameOf, LINES, markKey, type Mark, type View } from './types'

/**
 * The laptop that teaches. One set of candles rearranges itself into every strategy.
 * show(view) is all it needs: it works out what's new, and animates from wherever things are now.
 */
const FOV = 17, H = 5, POOL = 34, Z = 0.42
const TOP = H / 2 - 0.9, BOTTOM = -H / 2 + 0.95
const UP = new Color('#6f83ff'), DOWN = new Color('#ff4f93')
const COST = '#f2641c', MARK = '#93a5ff', PALE = '#c9d2ff'
const ease = (f: number) => { const x = Math.min(1, Math.max(0, f)); return x * x * (3 - 2 * x) }

interface Bar { x: number; o: number; c: number; h: number; l: number; s: number; a: number }
interface Stick { body: Mesh; wick: Mesh; skin: MeshPhysicalMaterial; base: Float32Array; now: Bar; want: Bar; wait: number; up: boolean }
interface Drawn { mark: Mark; group: Object3D; kind: 'grow' | 'drop' | 'trace'; fresh: boolean; born: number; y: number; own: { dispose(): void }[] }
interface Tag { el: HTMLElement; line: SVGLineElement; anchor: Vector3; top: boolean; x: number; y: number }

export class CandleStage {
  private renderer: WebGLRenderer
  private scene = new Scene()
  private camera = new PerspectiveCamera(FOV, 1, 1, 160)
  private root = new Group()
  private shell = new Group()
  private art = new Group()
  private env: Texture
  private keep: { dispose(): void }[] = []
  private shellKeep: { dispose(): void }[] = []
  private sticks: Stick[] = []
  private drawn: Drawn[] = []
  private tags: Tag[] = []
  private mouse = new Vector2()
  private lean = new Vector2()
  private glow!: Mesh
  private glowAt = 0
  private W = 9
  private narrow = false
  private view?: View
  private before = new Set<string>()
  private raf = 0
  private clock = 0
  private last = 0
  private started = 0
  private busyUntil = 0
  private tagged = true
  private visible = true
  private gone = false
  private turned = 0
  private size: ResizeObserver
  private seen: IntersectionObserver

  constructor(private canvas: HTMLCanvasElement, private overlay: HTMLElement | null, private o: { still: boolean; onSpare?: (labels: string[]) => void }) {
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
    this.renderer.toneMapping = NeutralToneMapping
    this.renderer.toneMappingExposure = 1.02
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = PCFSoftShadowMap
    const maker = new PMREMGenerator(this.renderer), room = new RoomEnvironment()
    this.env = maker.fromScene(room, 0.03).texture
    maker.dispose(); room.dispose()
    this.scene.environment = this.env; this.scene.environmentIntensity = 0.55
    const sun = new DirectionalLight('#ffffff', 2.1), rim = new DirectionalLight('#ffd9c4', 0.9)
    sun.position.set(-3.5, 9, 7.5); rim.position.set(6, 3, -3)
    sun.castShadow = true; sun.shadow.mapSize.setScalar(window.innerWidth < 768 ? 1024 : 2048)
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.intensity = 0.5
    Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 6, bottom: -6, near: 1, far: 24 })
    this.scene.add(sun, rim, new HemisphereLight('#ffffff', '#cfd6ff', 0.9), this.root)
    this.root.add(this.shell, this.art)
    this.buildSticks()
    this.turned = o.still ? 1 : 0

    this.size = new ResizeObserver(() => this.resize()); this.size.observe(canvas)
    this.seen = new IntersectionObserver(([e]) => { this.visible = !!e?.isIntersecting; this.wake() }); this.seen.observe(canvas)
    window.addEventListener('pointermove', this.onMove, { passive: true })
    this.resize()
  }

  /** quick: no stagger, for dragging a slider. */
  show(view: View, quick = false) {
    const same = this.view && this.view.candles === view.candles, back = same && view.upto < this.view!.upto
    this.before = same && this.view ? new Set([...this.view.marks, ...this.view.old].map(markKey)) : new Set()
    this.view = view
    const f = frameOf(view), was = this.sticks.filter((s) => s.want.a > 0).length
    let fresh = 0
    this.sticks.forEach((s, k) => {
      const c = view.candles[k], on = !!c && k < view.upto
      if (!c || !on) { s.want = { ...s.want, a: 0 }; s.wait = 0; return }
      const x = this.X(k, f.columns), Y = (v: number) => this.Y(v, f)
      const isNew = s.now.a < 0.02
      s.up = c[3] >= c[0]
      s.want = { x, o: Y(c[0]), h: Y(c[1]), l: Y(c[2]), c: Y(c[3]), s: this.pitch(f.columns) * 0.64, a: 1 }
      s.wait = 0
      if (isNew) { const y = Y(c[0]); s.now = { x, o: y, c: y, h: y, l: y, s: s.want.s, a: 0.02 }; s.skin.color.copy(s.up ? UP : DOWN); s.wait = quick || back ? 0 : (same ? 0.2 : 0) + Math.min(0.7, fresh++ * (was ? 0.07 : 0.03)) }
    })
    const settle = quick || back ? 0.3 : 0.45 + (fresh ? Math.min(0.7, fresh * 0.07) : 0)
    this.clearMarks()
    this.buildMarks(f, this.clock + settle)
    this.tagged = false
    this.started = this.clock + settle + 0.5
    this.busyUntil = this.clock + settle + 1.6
    this.onSpare([])
    if (this.o.still) this.jump()
    this.wake()
  }

  destroy() {
    this.gone = true
    cancelAnimationFrame(this.raf)
    this.size.disconnect(); this.seen.disconnect()
    window.removeEventListener('pointermove', this.onMove)
    this.clearMarks(); [...this.keep, ...this.shellKeep].forEach((k) => k.dispose())
    this.env.dispose(); this.renderer.dispose()
  }

  /* ---------- Building ---------- */
  private mesh(g: BufferGeometry, m: Material, x = 0, y = 0, z = 0, cast = true) {
    const o = new Mesh(g, m)
    o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true
    return o
  }

  private buildSticks() {
    const wick = new CapsuleGeometry(0.115, 1, 4, 10)
    this.keep.push(wick)
    for (let k = 0; k < POOL; k++) {
      const shape = new RoundedBoxGeometry(1, 1, 1, 4, 0.3), skin = glossy('#6f83ff')
      const body = this.mesh(shape, skin, 0, 0, Z), w = this.mesh(wick, skin, 0, 0, Z)
      body.frustumCulled = false
      this.art.add(body, w); this.keep.push(shape, skin)
      const none = { x: 0, o: 0, c: 0, h: 0, l: 0, s: 0.2, a: 0 }
      this.sticks.push({ body, wick: w, skin, base: Float32Array.from(shape.attributes.position!.array), now: { ...none }, want: { ...none }, wait: 0, up: true })
    }
  }

  private buildShell() {
    this.shellKeep.forEach((k) => k.dispose()); this.shellKeep = []; this.shell.clear()
    const W = this.W, deep = this.narrow ? 0.7 : 1.9
    const add = (g: BufferGeometry, m: Material, x = 0, y = 0, z = 0, cast = true) => { const o = this.mesh(g, m, x, y, z, cast); this.shell.add(o); this.shellKeep.push(g, m); return o }
    const white = { roughness: 0.4, clearcoat: 0.4 }
    add(panel(W + 0.36, H + 0.36, 0.14, 0.4), glossy('#ffffff', white))
    add(panel(W, H, 0.02, 0.26), glossy('#1a1f63', { roughness: 0.5, clearcoat: 0.25 }), 0, 0, 0.09, false)
    add(panel(W + 0.36, deep, 0.16, 0.34), glossy('#ffffff', white), 0, -H / 2 - 0.3, deep / 2).rotateX(-Math.PI / 2)
    if (!this.narrow) add(panel(W - 0.5, 1.1, 0.01, 0.2), glossy('#dfe5ff', { roughness: 0.6, clearcoat: 0.1 }), 0, -H / 2 - 0.2, 1.1, false).rotateX(-Math.PI / 2)
    add(new CapsuleGeometry(0.09, W * 0.7, 8, 16), glossy('#c5cdf5'), 0, -H / 2 - 0.18, 0.1).rotateZ(Math.PI / 2)
    add(new PlaneGeometry(60, 60), new ShadowMaterial({ color: '#1a1f63', opacity: 0.15 }), 0, -H / 2 - 0.42, 0, false).rotateX(-Math.PI / 2)
    const c = document.createElement('canvas'); c.width = c.height = 128
    const g = c.getContext('2d')!, r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    r.addColorStop(0, 'rgba(116,134,255,.5)'); r.addColorStop(1, 'rgba(116,134,255,0)')
    g.fillStyle = r; g.fillRect(0, 0, 128, 128)
    const map = new CanvasTexture(c)
    this.glow = add(new PlaneGeometry(H * 1.3, H * 0.96), new MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false }), 0, 0, 0.14, false)
    this.shellKeep.push(map)
  }

  /* ---------- Where things go ---------- */
  private pitch(columns: number) { return (this.W - 0.5) / columns }
  private X(k: number, columns: number) { return -(this.W - 0.5) / 2 + (k + 0.5) * this.pitch(columns) }
  private Y(v: number, f: { low: number; high: number }) { return BOTTOM + ((v - f.low) / (f.high - f.low)) * (TOP - BOTTOM) }

  private buildMarks(f: ReturnType<typeof frameOf>, at: number) {
    const v = this.view!, P = this.pitch(f.columns)
    const put = (mark: Mark, fresh: boolean, nth: number) => {
      const group = new Group(), own: { dispose(): void }[] = [], dim = fresh ? 1 : 0.4
      const add = (g: BufferGeometry, m: Material, x = 0, y = 0, z = 0) => { const o = this.mesh(g, m, x, y, z, false); o.receiveShadow = false; group.add(o); own.push(g, m); return o }
      const flat = (color: string, opacity = 1) => new MeshBasicMaterial({ color, transparent: true, opacity: opacity * dim, depthWrite: false, toneMapped: false })
      let kind: Drawn['kind'] = 'grow', y = 0
      if (mark.type === 'point') {
        kind = 'drop'
        const c = v.candles[mark.at], mid = c ? (c[1] + c[2]) / 2 : mark.y, up = mark.y >= mid
        // A flag sits just past the wick, so it never hides the candle.
        y = this.Y(c ? (up ? Math.max(mark.y, c[1]) : Math.min(mark.y, c[2])) : mark.y, f) + (up ? 0.2 : -0.2)
        const ball = glossy(mark.tone === 'bad' ? COST : '#ffffff', { transparent: true, opacity: fresh ? 1 : 0.5 })
        add(new SphereGeometry(Math.min(0.13, P * 0.42), 24, 16), ball)
        group.position.set(this.X(mark.at, f.columns), y, Z)
      } else {
        const x0 = this.X(mark.from, f.columns) - P / 2, x1 = Math.max(x0 + P, this.X(mark.to, f.columns) + P / 2), w = x1 - x0
        group.position.set(x0, 0, 0)
        if (mark.type === 'zone') {
          const a = this.Y(mark.low, f), b = this.Y(mark.high, f), color = mark.tone === 'bad' ? COST : MARK, h = Math.max(0.06, b - a)
          y = (a + b) / 2
          add(new RoundedBoxGeometry(w, h, 0.1, 3, Math.min(0.05, h / 2.1)), new MeshPhysicalMaterial({ color, transparent: true, opacity: 0.32 * dim, roughness: 0.25, depthWrite: false }), w / 2, y, 0.2)
          for (const e of [a, b]) add(new CapsuleGeometry(0.02, w, 4, 8), flat(mark.tone === 'bad' ? '#ffb98f' : PALE), w / 2, e, 0.27).rotateZ(Math.PI / 2)
        } else {
          y = this.Y(mark.y, f)
          if (mark.tone === 'bad') {
            const g = new CapsuleGeometry(0.032, 0.14, 4, 8), m = flat('#ff8a4a')
            own.push(g, m)
            for (let x = 0.1; x < w; x += 0.3) { const d = this.mesh(g, m, x, y, 0.3, false); d.receiveShadow = false; d.rotation.z = Math.PI / 2; group.add(d) }
          } else add(new CapsuleGeometry(mark.tone === 'good' ? 0.034 : 0.022, w, 4, 8), flat(mark.tone === 'good' ? '#8fa2ff' : PALE), w / 2, y, 0.3).rotateZ(Math.PI / 2)
        }
      }
      group.visible = false
      this.art.add(group)
      this.drawn.push({ mark, group, kind, fresh, born: at + nth * 0.16, y, own })
    }
    v.old.forEach((m) => put(m, false, 0))
    v.marks.forEach((m, k) => put(m, !0, this.before.has(markKey(m)) ? 0 : k))
    // Lines such as VWAP
    v.lines.forEach((line, n) => {
      // Supertrend jumps from one side of price to the other, so it's drawn in pieces.
      const pieces: Vector3[][] = [[]]
      let side = 0
      line.values.slice(0, v.upto).forEach((val, k) => {
        if (val === null) return
        const now = line.name === 'Supertrend' ? Math.sign(v.candles[k]![3] - val) : 0
        if (now !== side && pieces.at(-1)!.length) pieces.push([])
        side = now
        pieces.at(-1)!.push(new Vector3(this.X(k, f.columns), this.Y(val, f), 0.5))
      })
      for (const points of pieces) {
      if (points.length < 2) continue
      const tube = new TubeGeometry(new CatmullRomCurve3(points, false, 'catmullrom', 0.3), points.length * 6, 0.03, 8), m = new MeshBasicMaterial({ color: LINES[n % LINES.length], toneMapped: false })
      const o = this.mesh(tube, m, 0, 0, 0, false)
      o.receiveShadow = false; o.visible = false
      this.art.add(o)
      this.drawn.push({ mark: { type: 'point', at: 0, y: 0, tone: 'note', label: '' }, group: o, kind: 'trace', fresh: false, born: at - 0.1, y: 0, own: [tube, m] })
      }
    })
  }

  private clearMarks() {
    this.drawn.forEach((d) => { this.art.remove(d.group); d.own.forEach((x) => x.dispose()) })
    this.drawn = []
    this.tags.forEach((t) => { t.el.remove(); t.line.remove() })
    this.tags = []
  }

  /* ---------- Labels: only in the empty strips above and below the candles ---------- */
  private project(v: Vector3) {
    const p = this.root.localToWorld(v.clone()).project(this.camera)
    return { x: ((p.x + 1) / 2) * this.canvas.clientWidth, y: ((1 - p.y) / 2) * this.canvas.clientHeight }
  }

  private placeTags() {
    this.tagged = true
    const box = this.overlay, v = this.view
    if (!box || !v) return
    const svg = box.querySelector('svg')!, f = frameOf(v), P = this.pitch(f.columns), seen = v.candles.slice(0, v.upto)
    const left = this.project(new Vector3(-this.W / 2, 0, 0.1)).x + 12, right = this.project(new Vector3(this.W / 2, 0, 0.1)).x - 12
    const spare: string[] = [], levels = this.drawn.filter((d) => d.fresh && d.mark.type === 'level').map((d) => d.y), middle = (Math.max(...levels) + Math.min(...levels)) / 2
    let items = this.drawn.filter((d) => d.fresh && d.mark.label).map((d) => {
      const m = d.mark, at = m.type === 'point' ? m.at : Math.min(ends(m)[1], f.columns - 0.8), anchor = new Vector3(this.X(at, f.columns) + (m.type === 'point' ? 0 : P * 0.2), d.y, m.type === 'point' ? Z : 0.3)
      const hits = (up: boolean) => seen.filter((c, k) => Math.abs(k - at) < 0.9 && (up ? this.Y(c[1], f) > d.y + 0.05 : this.Y(c[2], f) < d.y - 0.05)).length
      const a = hits(true), b = hits(false), top = m.type === 'level' && levels.length > 1 && Math.max(...levels) - Math.min(...levels) > 0.3 ? d.y >= middle : a === b ? d.y >= (TOP + BOTTOM) / 2 : a < b
      const el = document.createElement('span')
      el.className = 'tag'; el.textContent = m.label
      if (m.tone === 'bad') el.classList.add('bad')
      box.append(el)
      return { el, anchor, top, w: el.offsetWidth, x: 0, label: m.label, want: 0 }
    })
    const limit = this.narrow ? 2 : 3, drop = (it: (typeof items)[number]) => { spare.push(it.label); it.el.remove(); items = items.filter((i) => i !== it) }
    for (const top of [true, false]) {
      for (;;) {
        const row = items.filter((i) => i.top === top)
        if (row.length > limit) { drop(row.at(-1)!); continue }
        row.forEach((i) => { i.want = this.project(i.anchor).x - i.w / 2; i.x = Math.max(left, Math.min(right - i.w, i.want)) })
        row.sort((a, b) => a.want - b.want)
        for (let k = 1; k < row.length; k++) row[k]!.x = Math.max(row[k]!.x, row[k - 1]!.x + row[k - 1]!.w + 12)
        let edge = right
        for (let k = row.length - 1; k >= 0; k--) { row[k]!.x = Math.min(row[k]!.x, edge - row[k]!.w); edge = row[k]!.x - 12 }
        if (row.length && row[0]!.x < left - 1) { drop(row.at(-1)!); continue }
        break
      }
    }
    for (const it of items) {
      const cx = it.x + it.w / 2, ratio = (cx - left) / Math.max(1, right - left), y = this.project(new Vector3((ratio - 0.5) * this.W, it.top ? H / 2 - 0.4 : -H / 2 + 0.4, 0.1)).y
      it.el.style.transform = `translate(${Math.round(it.x)}px, ${Math.round(y)}px) translateY(-50%)`
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line')
      svg.append(line)
      this.tags.push({ el: it.el, line, anchor: it.anchor, top: it.top, x: cx, y: y + (it.top ? 12 : -12) })
      requestAnimationFrame(() => it.el.classList.add('in'))
    }
    this.drawLeaders()
    this.onSpare(spare)
  }

  private drawLeaders() {
    for (const t of this.tags) {
      const p = this.project(t.anchor), far = Math.hypot(p.x - t.x, p.y - t.y), gap = Math.min(0.9, 6 / Math.max(6, far))
      t.line.setAttribute('x1', String(t.x)); t.line.setAttribute('y1', String(t.y))
      t.line.setAttribute('x2', String(p.x + (t.x - p.x) * gap)); t.line.setAttribute('y2', String(p.y + (t.y - p.y) * gap))
    }
  }

  private onSpare(labels: string[]) { this.o.onSpare?.(labels) }

  /* ---------- Running ---------- */
  private wake() { if (!this.raf && !this.gone && this.visible) { this.last = performance.now(); this.raf = requestAnimationFrame(this.frame) } }

  private onMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch' || this.o.still) return
    this.mouse.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1)
  }

  private resize() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight
    if (!w || !h) return
    this.renderer.setPixelRatio(Math.min(2, Math.max(1.5, devicePixelRatio)))
    this.renderer.setSize(w, h, false)
    this.narrow = w < 560
    const W = this.narrow ? Math.max(5.2, 5.9 * (w / h) - 0.5) : Math.max(6.8, Math.min(9, 6.1 * (w / h) - 0.6))
    if (Math.abs(W - this.W) > 0.01 || !this.shell.children.length) { this.W = W; this.buildShell() }
    this.camera.aspect = w / h
    const t = 2 * Math.tan((FOV * Math.PI) / 360), fitW = W + (this.narrow ? 0.6 : 1.1), fitH = H + (this.narrow ? 0.95 : 1.35)
    this.camera.position.set(0, -0.3, Math.max(fitW / (t * this.camera.aspect), fitH / t) + 0.8)
    this.camera.lookAt(0, -0.3, 0)
    this.camera.updateProjectionMatrix()
    if (this.view) { const v = this.view; this.view = undefined; this.show(v, true); this.jump() }
    this.wake()
  }

  /** Straight to the end of whatever is moving. */
  private jump() {
    for (const s of this.sticks) { s.now = { ...s.want }; s.wait = 0; s.skin.color.copy(s.up ? UP : DOWN) }
    this.started = 0
    this.drawn.forEach((d) => { d.born = -9 })
  }

  private frame = (time: number) => {
    this.raf = 0
    if (this.gone || !this.visible) return
    const dt = Math.min(0.05, (time - this.last) / 1000), pull = 1 - Math.exp(-dt * 9)
    this.last = time
    this.clock += dt
    if (this.turned < 1) this.turned = Math.min(1, this.turned + dt / 0.9)
    const turn = 1 - (1 - this.turned) ** 3, idle = this.o.still || this.narrow ? 0 : 1
    this.lean.lerp(this.mouse, 0.05)
    this.root.rotation.set((this.narrow ? 0.18 : 0.2) + this.lean.y * 0.03 * idle, -0.46 + turn * (this.narrow ? 0.42 : 0.36) + idle * (this.lean.x * 0.05 + Math.sin(this.clock * 0.78) * 0.02), 0)
    this.root.updateMatrixWorld()

    let lastX = 0
    this.sticks.forEach((s, k) => {
      const n = s.now, w = s.want
      if (s.wait > 0) s.wait -= dt
      else for (const key of ['x', 'o', 'c', 'h', 'l', 's', 'a'] as const) n[key] += (w[key] - n[key]) * pull
      const on = n.a > 0.015
      s.body.visible = s.wick.visible = on && (s.wait <= 0 || n.a > 0.05)
      if (!on) return
      if (w.a && k === (this.view?.upto ?? 0) - 1) lastX = n.x
      const size = n.s * Math.min(1, n.a * 1.05), tall = Math.max(0.5, Math.abs(n.c - n.o) / size), p = s.body.geometry.attributes.position!
      for (let v = 1; v < s.base.length; v += 3) (p.array as Float32Array)[v] = s.base[v]! + (Math.sign(s.base[v]!) * (tall - 1)) / 2
      p.needsUpdate = true
      s.body.scale.setScalar(size)
      s.body.position.set(n.x, (n.o + n.c) / 2, Z)
      const high = Math.max(n.h, n.o, n.c), low = Math.min(n.l, n.o, n.c)
      s.wick.position.set(n.x, (high + low) / 2, Z)
      s.wick.scale.set(size, Math.max(0.01, (high - low) / 1.23), size)
      s.skin.color.lerp(s.up ? UP : DOWN, pull)
    })
    this.glowAt += (lastX - this.glowAt) * pull * 0.5
    if (this.glow) this.glow.position.x = this.glowAt

    for (const d of this.drawn) {
      const f = ease((this.clock - d.born) / (d.kind === 'drop' ? 0.3 : 0.42))
      d.group.visible = f > 0
      if (d.kind === 'grow') d.group.scale.x = d.fresh ? Math.max(0.001, f) : 1
      else if (d.kind === 'drop') { d.group.position.y = d.y + (1 - f) * 0.5; d.group.scale.setScalar(Math.max(0.001, f)) }
      else { const g = (d.group as Mesh).geometry; g.setDrawRange(0, Math.floor((g.index!.count / 6) * f) * 6) }
    }
    if (!this.tagged && this.clock >= this.started && this.turned >= 1) this.placeTags()
    else if (this.tags.length) this.drawLeaders()
    this.renderer.render(this.scene, this.camera)
    if (this.o.still ? !this.tagged || this.turned < 1 : !this.narrow || this.clock < this.busyUntil || !this.tagged || this.turned < 1) this.wake()
  }
}
