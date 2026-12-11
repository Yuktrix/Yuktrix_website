import {
  CapsuleGeometry, Color, CylinderGeometry, DirectionalLight, DynamicDrawUsage, ExtrudeGeometry, Group, HemisphereLight,
  InstancedMesh, Matrix4, Mesh, MeshPhysicalMaterial, NeutralToneMapping, Object3D, PCFSoftShadowMap, PerspectiveCamera,
  CanvasTexture, MeshBasicMaterial, PlaneGeometry, PMREMGenerator, SRGBColorSpace, Scene, ShadowMaterial, Shape, SphereGeometry, TorusGeometry, Vector2, WebGLRenderer,
  type BufferGeometry, type Material, type Texture,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Account } from '../simulate'
import { glossy, panel } from './parts'

/**
 * The homepage object. Traders see a laptop replaying one account's 200 trades at the risk they chose.
 * Below the money it started with, candles turn orange. The dots are forty accounts: orange ones lost money.
 * Business owners see a clock: each tick is an hour a week, and it turns orange when that hour is lost.
 */
export type HeroMode = 'trader' | 'business'

const BLUE = '#3f51e8', DEEP = '#1a1f63', PINK = '#d01b66', ORANGE = '#f2641c', LILAC = '#aab6ff'
const FOV = 17, AWAY = 13 * Math.tan(Math.PI / 12) / Math.tan((FOV * Math.PI) / 360)
const FLOOR = -1.5, CANDLES = 11, START = 0.02, KEYS = 40, TICKS = 32, DOTS = 40

const mix = (a: number, b: number, f: number) => a + (b - a) * f
const clamp = (v: number) => Math.min(1, Math.max(0, v))
const pop = (f: number) => { const x = clamp(f) - 1; return 1 + 2.1 * x ** 3 + 1.1 * x ** 2 }

export class HeroScene {
  private renderer: WebGLRenderer
  private scene = new Scene()
  private camera = new PerspectiveCamera(FOV, 1, 1, 160)
  private root = new Group()
  private groups: Record<HeroMode, Group> = { trader: new Group(), business: new Group() }
  private shown: Record<HeroMode, number> = { trader: 0, business: 0 }
  private geometries = new Set<BufferGeometry>()
  private materials = new Set<Material>()
  private env: Texture
  private mouse = new Vector2()
  private lean = new Vector2()
  private raf = 0
  private visible = true
  private gone = false
  private born = -1
  private small: boolean
  private size: ResizeObserver
  private seen: IntersectionObserver

  private candles: { body: Mesh; wick: Mesh; base: Float32Array; skin: MeshPhysicalMaterial }[] = []
  private keys!: InstancedMesh
  private ticks!: InstancedMesh
  private tickLost = new Float32Array(TICKS)
  private hands: Group[] = []
  private floaters: { item: Object3D; x: number; y: number; z: number; phase: number; turn: number }[] = []
  private up = new Color('#6f83ff')
  private down = new Color('#ff4f93')
  private dummy = new Object3D()
  private blue = new Color(BLUE)
  private orange = new Color(ORANGE)
  private tint = new Color()
  private angle = 0

  private account?: Account
  private bars = Array.from({ length: CANDLES }, () => [START, START, START, START])
  private dots!: InstancedMesh
  private dotLost = new Float32Array(DOTS)
  private screen = document.createElement('canvas')
  private screenMap!: CanvasTexture
  private said = ''
  private hours = 16

  constructor(private canvas: HTMLCanvasElement, private mode: HeroMode, private still: boolean) {
    this.small = window.innerWidth < 768
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
    this.renderer.toneMapping = NeutralToneMapping
    this.renderer.toneMappingExposure = 1.02
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = PCFSoftShadowMap

    const maker = new PMREMGenerator(this.renderer), room = new RoomEnvironment()
    this.env = maker.fromScene(room, 0.03).texture
    maker.dispose(); room.dispose()
    this.scene.environment = this.env
    this.scene.environmentIntensity = 0.55

    const sun = new DirectionalLight('#ffffff', 2.1)
    sun.position.set(-3.5, 9, 5.5)
    sun.castShadow = true
    sun.shadow.mapSize.setScalar(this.small ? 1024 : 2048)
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.intensity = 0.5
    Object.assign(sun.shadow.camera, { left: -4.6, right: 4.6, top: 4.2, bottom: -4.2, near: 2, far: 20 })
    const rim = new DirectionalLight('#ffd9c4', 0.9)
    rim.position.set(6, 3, -3)
    this.scene.add(sun, rim, new HemisphereLight('#ffffff', '#cfd6ff', 0.9), this.root)
    this.camera.position.set(0, 0, AWAY)

    this.buildStand(); this.buildTrader(); this.buildBusiness()
    this.root.add(this.groups.trader, this.groups.business)
    this.shown[mode] = this.still ? 1 : 0

    this.size = new ResizeObserver(() => this.resize()); this.size.observe(canvas)
    this.seen = new IntersectionObserver(([e]) => { this.visible = !!e?.isIntersecting; this.wake() }); this.seen.observe(canvas)
    window.addEventListener('pointermove', this.onMove, { passive: true })
    this.resize(); this.wake()
  }

  set(state: { mode: HeroMode; account: Account; hours: number }) {
    Object.assign(this, state)
    this.write()
    if (this.still) this.settle()
    this.wake()
  }

  destroy() {
    this.gone = true
    cancelAnimationFrame(this.raf)
    this.size.disconnect(); this.seen.disconnect()
    window.removeEventListener('pointermove', this.onMove)
    this.geometries.forEach((g) => g.dispose()); this.materials.forEach((m) => m.dispose())
    this.screenMap.dispose(); this.dots.dispose(); this.keys.dispose(); this.ticks.dispose(); this.env.dispose(); this.renderer.dispose()
  }

  /* ---------- Building ---------- */
  private keep<T extends Mesh>(mesh: T, cast = true) {
    this.geometries.add(mesh.geometry); this.materials.add(mesh.material as Material)
    mesh.castShadow = cast; mesh.receiveShadow = true
    return mesh
  }

  private mesh(geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0, cast = true) {
    const m = this.keep(new Mesh(geometry, material), cast)
    m.position.set(x, y, z)
    return m
  }

  private float(parent: Group, item: Object3D, x: number, y: number, z: number, phase: number, turn: number) {
    parent.add(item)
    this.floaters.push({ item, x, y, z, phase, turn })
  }

  private buildStand() {
    const white = glossy('#ffffff', { roughness: 0.4, clearcoat: 0.4 })
    this.root.add(
      this.mesh(panel(5.9, 3.5, 0.2, 0.5), white, 0, FLOOR - 0.13, 0).rotateX(-Math.PI / 2),
      this.mesh(panel(5.5, 3.1, 0.01, 0.36), glossy('#dfe5ff', { roughness: 0.6, clearcoat: 0.1 }), 0, FLOOR - 0.025, 0, false).rotateX(-Math.PI / 2),
    )
    const ground = this.mesh(new PlaneGeometry(40, 40), new ShadowMaterial({ color: DEEP, opacity: 0.15 }), 0, FLOOR - 0.26, 0, false)
    this.root.add(ground.rotateX(-Math.PI / 2))
  }

  private buildTrader() {
    const g = this.groups.trader
    // The lid, leaning back a little
    const lid = new Group()
    lid.add(
      this.mesh(panel(5.5, 3.46, 0.1, 0.34), glossy('#ffffff', { roughness: 0.4, clearcoat: 0.4 })),
      this.mesh(panel(5.12, 3.06, 0.02, 0.2), glossy(DEEP, { roughness: 0.35, clearcoat: 0.6 }), 0, 0, 0.07, false),
    )
    const rule = glossy('#4a55b4', { roughness: 0.6, clearcoat: 0 }), bar = new CapsuleGeometry(0.01, 4.5, 4, 8)
    for (const y of [-0.62, 0.66]) lid.add(this.mesh(bar, rule, 0, y, 0.12, false).rotateZ(Math.PI / 2))
    // The money it started with, in dashes
    const dash = new CapsuleGeometry(0.022, 0.16, 4, 10), warn = glossy('#cfd6ff')
    for (let k = 0; k < 16; k++) lid.add(this.mesh(dash, warn, (k - 7.5) * 0.3, START, 0.14, false).rotateZ(Math.PI / 2))
    const chart = new Group()
    chart.position.z = 0.36
    lid.add(chart)
    // Words: won or lost, and how many of the forty did
    this.screen.width = 1024; this.screen.height = 612
    this.screenMap = new CanvasTexture(this.screen)
    this.screenMap.colorSpace = SRGBColorSpace; this.screenMap.anisotropy = 8
    const words = new Mesh(new PlaneGeometry(5.12, 3.06), new MeshBasicMaterial({ map: this.screenMap, transparent: true, depthWrite: false, toneMapped: false }))
    words.position.z = 0.135
    this.geometries.add(words.geometry); this.materials.add(words.material)
    lid.add(words)
    document.fonts?.ready.then(() => { if (!this.gone) { this.said = ''; this.write(); this.wake() } })
    // Forty accounts
    this.dots = this.keep(new InstancedMesh(new SphereGeometry(0.082, 18, 14), glossy('#ffffff'), DOTS), false)
    this.dots.frustumCulled = false
    for (let k = 0; k < DOTS; k++) { this.dots.setMatrixAt(k, new Matrix4().makeTranslation((Math.floor(k / 2) - 9.5) * 0.236, k % 2 ? -1.02 : -0.8, 0.15)); this.dots.setColorAt(k, this.up) }
    lid.add(this.dots)
    lid.position.set(0, FLOOR + 1.82, -1.62)
    lid.rotation.x = -0.12
    g.add(lid, this.mesh(new CapsuleGeometry(0.09, 4, 8, 16), glossy('#c5cdf5'), 0, FLOOR + 0.06, -1.4).rotateZ(Math.PI / 2))
    g.add(this.mesh(panel(1.5, 0.62, 0.01, 0.12), glossy('#f4f6ff', { roughness: 0.5 }), 0, FLOOR - 0.005, 1.14, false).rotateX(-Math.PI / 2))

    for (let k = 0; k < CANDLES; k++) {
      const shape = new RoundedBoxGeometry(0.27, 1, 0.27, 4, 0.085)
      const x = (k - (CANDLES - 1) / 2) * 0.43
      const skin = glossy('#6f83ff'), body = this.mesh(shape, skin, x), wick = this.mesh(new CapsuleGeometry(0.032, 1, 4, 10), skin, x)
      chart.add(body, wick)
      this.candles.push({ body, wick, skin, base: Float32Array.from(shape.attributes.position!.array) })
    }

    this.keys = this.keep(new InstancedMesh(new RoundedBoxGeometry(0.43, 0.18, 0.37, 4, 0.06), glossy('#f6f7ff', { roughness: 0.4, clearcoat: 0.5 }), KEYS))
    this.keys.frustumCulled = false
    for (let k = 0; k < KEYS; k++) this.keys.setMatrixAt(k, new Matrix4().makeTranslation((k % 10 - 4.5) * 0.5, FLOOR + 0.05, -0.82 + Math.floor(k / 10) * 0.44))
    g.add(this.keys)
  }

  private buildBusiness() {
    const g = this.groups.business, clock = new Group()
    const white = glossy('#ffffff')
    clock.add(
      this.mesh(new TorusGeometry(1.52, 0.17, 24, 96), glossy(BLUE)),
      this.mesh(new CylinderGeometry(1.5, 1.5, 0.16, 72), glossy('#f7f8ff', { roughness: 0.5, clearcoat: 0.3 }), 0, 0, -0.05).rotateX(Math.PI / 2),
    )
    this.ticks = this.keep(new InstancedMesh(new CapsuleGeometry(0.048, 0.2, 6, 14), glossy('#ffffff'), TICKS), false)
    this.ticks.instanceMatrix.setUsage(DynamicDrawUsage)
    this.ticks.frustumCulled = false
    for (let k = 0; k < TICKS; k++) this.ticks.setColorAt(k, this.blue)
    clock.add(this.ticks)
    for (const [length, thick, z] of [[0.62, 0.06, 0.16], [0.92, 0.042, 0.24]] as const) {
      const hand = new Group()
      hand.add(this.mesh(new CapsuleGeometry(thick, length, 8, 16), glossy(DEEP), 0, length / 2, z))
      this.hands.push(hand); clock.add(hand)
    }
    clock.add(this.mesh(new SphereGeometry(0.13, 28, 20), glossy(PINK), 0, 0, 0.24))
    clock.position.set(0, 0.42, -0.15)
    clock.scale.setScalar(1.1)
    g.add(clock, this.mesh(new RoundedBoxGeometry(1.5, 0.3, 0.7, 5, 0.13), white, 0, FLOOR + 0.1, -0.15))

    // A spreadsheet
    const sheet = new Group(), cell = new RoundedBoxGeometry(0.25, 0.17, 0.05, 3, 0.024)
    sheet.add(this.mesh(panel(1.15, 1.15, 0.08, 0.16), white))
    const head = glossy(BLUE), body = glossy('#cdd6ff', { roughness: 0.5 })
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) sheet.add(this.mesh(cell, r ? body : head, (c - 1) * 0.32, 0.36 - r * 0.24, 0.08, false))
    this.float(g, sheet, -2.2, 1.5, 0.35, 0, 0.35)

    // A chat message
    const chat = new Group(), pink = glossy(PINK)
    const tail = new Shape(); tail.moveTo(0, 0); tail.lineTo(0.34, 0); tail.lineTo(0.02, -0.3)
    chat.add(this.mesh(panel(1.25, 0.8, 0.12, 0.28), pink), this.mesh(new ExtrudeGeometry(tail, { depth: 0.1, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 }), pink, -0.42, -0.34, -0.05))
    for (const x of [-0.3, 0, 0.3]) chat.add(this.mesh(new SphereGeometry(0.085, 20, 14), white, x, 0, 0.11, false))
    this.float(g, chat, 2.3, 1.75, 0.2, 2, -0.2)

    // One person
    const person = new Group(), skin = glossy(LILAC)
    person.add(this.mesh(new SphereGeometry(0.27, 32, 24), skin, 0, 0.44, 0), this.mesh(new CapsuleGeometry(0.3, 0.26, 12, 28, 1), skin, 0, -0.12, 0).rotateZ(Math.PI / 2))
    this.float(g, person, 2.1, -0.72, 0.8, 4, -0.1)
  }

  /* ---------- Running ---------- */
  private wake() { if (!this.raf && !this.gone && this.visible) this.raf = requestAnimationFrame(this.frame) }

  private onMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch' || this.still) return
    this.mouse.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1)
  }

  private resize() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight
    if (!w || !h) return
    const wide = w >= 900
    this.renderer.setPixelRatio(Math.min(2, Math.max(1.5, window.devicePixelRatio)))
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    // Wide screens: the object fills the right-hand side. Narrow: it sits in the middle.
    const zoom = wide ? Math.min(0.88, (w * 0.46) / (h * 0.96)) : Math.min(1.22, (w / h) * 0.85)
    this.camera.position.z = AWAY / zoom
    this.camera.setViewOffset(w, h, wide ? -0.235 * w : 0, 0, w, h)
    this.camera.updateProjectionMatrix()
    this.wake()
  }

  private settle() {
    this.shown.trader = this.mode === 'trader' ? 1 : 0; this.shown.business = 1 - this.shown.trader
    this.tickLost.forEach((_, k) => { this.tickLost[k] = k < this.hours ? 1 : 0 })
    this.bars.forEach((b, k) => this.goal(k).forEach((v, n) => { b[n] = v }))
    this.dotLost.forEach((_, k) => { this.dotLost[k] = k < (this.account?.losers ?? 0) ? 1 : 0 })
  }

  private frame = (now: number) => {
    this.raf = 0
    if (this.gone || !this.visible) return
    if (this.born < 0) { this.born = now; if (this.still) this.settle() }
    const t = this.still ? 3 : now / 1000
    for (const m of ['trader', 'business'] as const) {
      // The one leaving shrinks first, then the new one springs up.
      const other = m === 'trader' ? 'business' : 'trader'
      if (this.mode === m) { if (this.shown[other] <= 0) this.shown[m] = Math.min(1, this.shown[m] + 0.014) }
      else this.shown[m] = Math.max(0, this.shown[m] - 0.06)
      const f = this.shown[m], group = this.groups[m]
      group.visible = f > 0
      group.scale.setScalar(Math.max(0.001, this.mode === m ? Math.min(1, pop(f * 2.2)) : f))
      group.position.y = (1 - clamp(group.scale.x)) * FLOOR
    }
    this.lean.x = mix(this.lean.x, this.mouse.x, 0.04); this.lean.y = mix(this.lean.y, this.mouse.y, 0.04)
    this.root.rotation.set(0.3 + this.lean.y * 0.05, -0.46 + this.lean.x * 0.14 + (this.still ? 0 : Math.sin(t * 0.3) * 0.06), 0)

    if (this.groups.trader.visible) this.drawTrader()
    if (this.groups.business.visible) this.drawBusiness(t)
    for (const f of this.floaters) {
      f.item.position.set(f.x, f.y + Math.sin(t * 1.1 + f.phase) * 0.09, f.z)
      f.item.rotation.set(Math.sin(t * 0.8 + f.phase) * 0.07, 0.3 + Math.sin(t * 0.6 + f.phase) * 0.22, f.turn * 0.35 + Math.sin(t * 0.9 + f.phase) * 0.05)
    }
    this.renderer.render(this.scene, this.camera)
    if (!this.still) this.wake()
  }

  /** Where a candle belongs. Small risks stay close to the line; big ones swing to the edges of the screen. */
  private goal(k: number) {
    const all = this.account?.candles ?? [], most = Math.max(0.05, ...all.flatMap((c) => c.map((v) => Math.abs(Math.log(v)))))
    const size = (0.6 * Math.tanh(most * 2.2 + 0.4)) / most
    return (all[k] ?? [1, 1, 1, 1]).map((v) => START + size * Math.log(v))
  }

  /** The words on the laptop. */
  private write() {
    if (!this.account || !this.screenMap) return
    const { end, losers } = this.account, won = end >= 1
    const amount = Math.round(Math.abs(end - 1) * 1000) * 100, key = `${won}${amount}${losers}`
    if (key === this.said) return
    this.said = key
    const g = this.screen.getContext('2d')!, font = (px: number) => { g.font = `650 ${px}px "Archivo Text", system-ui, sans-serif` }
    g.clearRect(0, 0, 1024, 612)
    g.textBaseline = 'middle'
    g.textAlign = 'left'; font(86); g.fillStyle = won ? '#ffffff' : '#ff9a5e'
    g.fillText(`${won ? 'Won' : 'Lost'} ₹${amount.toLocaleString('en-IN')}`, 56, 96)
    g.textAlign = 'right'; font(38); g.fillStyle = '#c3caf3'
    g.fillText('on ₹1,00,000', 968, 102)
    font(44); g.fillStyle = '#a9b6ff'; g.fillText(`${DOTS - losers} won`, 968, 566)
    g.textAlign = 'left'; g.fillStyle = '#ff9a5e'; g.fillText(`${losers} lost`, 56, 566)
    this.screenMap.needsUpdate = true
  }

  private drawTrader() {
    const lost = this.account?.losers ?? 0
    for (let k = 0; k < DOTS; k++) {
      const f = (this.dotLost[k] = mix(this.dotLost[k]!, k < lost ? 1 : 0, 0.12))
      this.dots.setColorAt(k, this.tint.copy(this.up).lerp(this.orange, f))
    }
    this.dots.instanceColor!.needsUpdate = true
    this.candles.forEach(({ body, wick, base, skin }, k) => {
      const now = this.bars[k]!, rise = clamp(this.shown.trader * 3.2 - k * 0.12)
      this.goal(k).forEach((v, n) => { now[n] = mix(now[n]!, v, 0.14) })
      const [o, hi, lo, c] = now as [number, number, number, number]
      const h = Math.max(0.13, Math.abs(c - o)) * rise + 0.001
      const p = body.geometry.attributes.position!
      for (let v = 1; v < base.length; v += 3) (p.array as Float32Array)[v] = base[v]! + (Math.sign(base[v]!) * (h - 1)) / 2
      p.needsUpdate = true
      body.position.y = (o + c) / 2
      wick.position.y = (hi + lo) / 2
      wick.scale.y = (Math.max(hi - lo, Math.abs(c - o)) + 0.12) / 1.06 * rise + 0.001
      body.visible = wick.visible = rise > 0.02
      skin.color.lerp((o + c) / 2 < START ? this.orange : c >= o ? this.up : this.down, this.still ? 1 : 0.1)
    })
  }

  private drawBusiness(t: number) {
    for (let k = 0; k < TICKS; k++) {
      const f = (this.tickLost[k] = mix(this.tickLost[k]!, k < this.hours ? 1 : 0, 0.1))
      const a = Math.PI / 2 - (k / TICKS) * Math.PI * 2
      this.dummy.position.set(Math.cos(a) * 1.16, Math.sin(a) * 1.16, 0.1 + f * 0.08)
      this.dummy.rotation.set(0, 0, a - Math.PI / 2)
      this.dummy.scale.setScalar(1 + f * 0.35)
      this.dummy.updateMatrix()
      this.ticks.setMatrixAt(k, this.dummy.matrix)
      this.ticks.setColorAt(k, this.tint.copy(this.blue).lerp(this.orange, f))
    }
    this.ticks.instanceMatrix.needsUpdate = true; this.ticks.instanceColor!.needsUpdate = true
    // The busier the week, the faster it spins.
    this.angle += this.still ? 0 : 0.006 + this.hours * 0.0007
    this.hands[0]!.rotation.z = -0.9 - this.angle / 12
    this.hands[1]!.rotation.z = -this.angle
  }
}
