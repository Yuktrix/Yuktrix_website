import { Color, CylinderGeometry, DirectionalLight, ExtrudeGeometry, Group, HemisphereLight, InstancedMesh, LatheGeometry, Mesh, MeshPhysicalMaterial, NeutralToneMapping, Object3D, Path, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, ShadowMaterial, Shape, Vector2, WebGLRenderer, type BufferGeometry, type Material, type Texture } from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { glossy } from './parts'

/**
 * A hundred beads on an abacus. Each is one in every hundred simulated runs: orange beads lost 30% on the way.
 * Moving a slider pushes beads across, the way a shopkeeper would count them.
 */
const ROWS = 5, PER = 20, FOV = 18, H = 4.6, RIM = 0.36
const LOST = new Color('#f2641c'), KEPT = new Color('#7587ff')

const outline = (s: Shape | Path, w: number, h: number, r: number) => {
  const x = w / 2 - r, y = h / 2 - r
  s.absarc(x, y, r, 0, Math.PI / 2, false); s.absarc(-x, y, r, Math.PI / 2, Math.PI, false)
  s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5, false); s.absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2, false)
  s.closePath()
}

interface Bead { row: number; n: number; x: number; speed: number; want: number; wait: number; roll: number; tint: Color; lost: boolean }

export class Abacus {
  private renderer: WebGLRenderer
  private scene = new Scene()
  private camera = new PerspectiveCamera(FOV, 1, 1, 120)
  private root = new Group()
  private body = new Group()
  private env: Texture
  private parts: { dispose(): void }[] = []
  private beads!: InstancedMesh
  private list: Bead[] = []
  private dummy = new Object3D()
  private mouse = new Vector2()
  private lean = new Vector2()
  private W = 9
  private pitch = 0.4
  private lost = -1
  private raf = 0
  private last = 0
  private visible = false
  private gone = false
  private size: ResizeObserver
  private seen: IntersectionObserver

  constructor(private canvas: HTMLCanvasElement, private still: boolean) {
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
    this.renderer.toneMapping = NeutralToneMapping
    this.renderer.toneMappingExposure = 1.04
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = PCFSoftShadowMap
    const maker = new PMREMGenerator(this.renderer), room = new RoomEnvironment()
    this.env = maker.fromScene(room, 0.03).texture
    maker.dispose(); room.dispose()
    this.scene.environment = this.env; this.scene.environmentIntensity = 0.6
    const sun = new DirectionalLight('#ffffff', 2.2), rim = new DirectionalLight('#ffd9c4', 1)
    sun.position.set(-4, 9, 9); rim.position.set(7, 2, -2)
    sun.castShadow = true; sun.shadow.mapSize.setScalar(window.innerWidth < 768 ? 1024 : 2048)
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.intensity = 0.6
    Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 7, bottom: -7, near: 1, far: 26 })
    this.scene.add(sun, rim, new HemisphereLight('#ffffff', '#8d9aff', 0.9), this.root)
    this.root.add(this.body)
    for (let row = 0; row < ROWS; row++) for (let n = 0; n < PER; n++) this.list.push({ row, n, x: 0, speed: 0, want: 0, wait: 0, roll: 0, tint: KEPT.clone(), lost: false })

    this.size = new ResizeObserver(() => this.resize()); this.size.observe(canvas)
    this.seen = new IntersectionObserver(([e]) => { this.visible = !!e?.isIntersecting; this.wake() }, { threshold: 0.15 }); this.seen.observe(canvas)
    window.addEventListener('pointermove', this.onMove, { passive: true })
  }

  /** How many of the hundred lost 30%. */
  set(lost: number) {
    const first = this.lost < 0
    this.lost = lost
    if (!this.beads) return
    const gap = this.gap
    for (const b of this.list) {
      const here = Math.floor(lost / ROWS) + (b.row < lost % ROWS ? 1 : 0), was = b.lost
      b.lost = b.n < here
      b.want = this.left + (b.n + 0.5) * this.pitch + (b.lost ? 0 : gap)
      // The bead nearest the gap moves first, so they follow each other across.
      const order = b.lost ? b.n : here - 1 - b.n
      b.wait = first ? 0.25 + b.n * 0.035 + b.row * 0.06 : was !== b.lost ? Math.min(0.35, Math.abs(order) * 0.018 + b.row * 0.025) : 0
      if (first) { b.x = this.left + (b.n + 0.5) * this.pitch + gap }
    }
    if (this.still) this.settle()
    this.wake()
  }

  destroy() {
    this.gone = true
    cancelAnimationFrame(this.raf)
    this.size.disconnect(); this.seen.disconnect()
    window.removeEventListener('pointermove', this.onMove)
    this.parts.forEach((p) => p.dispose()); this.beads?.dispose(); this.env.dispose(); this.renderer.dispose()
  }

  private get left() { return -(this.W - RIM * 2) / 2 + 0.06 }
  private get gap() { return this.pitch * 2.6 }

  private build() {
    this.parts.forEach((p) => p.dispose()); this.beads?.dispose(); this.parts = []; this.body.clear()
    const { W } = this, inW = W - RIM * 2, inH = H - RIM * 2, rowH = inH / ROWS
    this.pitch = (inW - 0.12) / (PER + 2.6)
    const add = (g: BufferGeometry, m: Material, x = 0, y = 0, z = 0) => {
      const o = new Mesh(g, m)
      o.position.set(x, y, z); o.castShadow = o.receiveShadow = true
      this.body.add(o); this.parts.push(g, m)
      return o
    }
    // Frame
    const shape = new Shape(), hole = new Path()
    outline(shape, W, H, 0.5); outline(hole, inW, inH, 0.22); shape.holes.push(hole)
    const frame = new ExtrudeGeometry(shape, { depth: 0.5, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 5, curveSegments: 20 }).translate(0, 0, -0.25)
    add(frame, glossy('#ffffff', { roughness: 0.36, clearcoat: 0.5 }))
    // Back board, so the beads have something to throw a shadow on
    add(new PlaneGeometry(inW + 0.3, inH + 0.3), glossy('#151a58', { roughness: 0.6, clearcoat: 0.2 }), 0, 0, -0.27).castShadow = false
    // Rods
    const rod = new CylinderGeometry(0.045, 0.045, inW + 0.2, 16), metal = glossy('#cfd6ff')
    for (let r = 0; r < ROWS; r++) add(rod, metal, 0, inH / 2 - rowH * (r + 0.5), 0.02).rotateZ(Math.PI / 2)
    // Floor shadow
    const floor = add(new PlaneGeometry(50, 50), new ShadowMaterial({ color: '#0b0f3d', opacity: 0.4 }), 0, -H / 2 - 0.1)
    floor.rotateX(-Math.PI / 2); floor.castShadow = false

    // Beads: a rounded ring, turned on a lathe
    const R = Math.min(rowH * 0.43, this.pitch * 1.05), half = this.pitch * 0.475, round = Math.min(half, R * 0.7), points: Vector2[] = [new Vector2(0.06, -half)]
    for (let k = 0; k <= 14; k++) { const a = -Math.PI / 2 + (k / 14) * Math.PI; points.push(new Vector2(R - round + Math.cos(a) * round, Math.sin(a) * half)) }
    points.push(new Vector2(0.06, half))
    const g = new LatheGeometry(points, 40).rotateZ(Math.PI / 2), m = glossy('#ffffff', { roughness: 0.22, clearcoat: 1 }) as MeshPhysicalMaterial
    this.parts.push(g, m)
    this.beads = new InstancedMesh(g, m, ROWS * PER)
    this.beads.castShadow = this.beads.receiveShadow = true
    this.beads.frustumCulled = false
    this.body.add(this.beads)
    const at = this.lost; this.lost = -1
    if (at >= 0) { this.set(at); if (this.built) this.settle() }
    this.built = true
  }
  private built = false

  private settle() { for (const b of this.list) { b.x = b.want; b.speed = 0; b.wait = 0; b.tint.copy(b.lost ? LOST : KEPT) } }

  private onMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch' || this.still) return
    this.mouse.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1)
    this.wake()
  }

  private resize() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight
    if (!w || !h) return
    this.renderer.setPixelRatio(Math.min(2, devicePixelRatio))
    this.renderer.setSize(w, h, false)
    const aspect = w / h, W = Math.max(6.6, Math.min(11.5, H * aspect * 0.86))
    this.camera.aspect = aspect
    const t = 2 * Math.tan((FOV * Math.PI) / 360)
    this.camera.position.set(0, 0, Math.max((W + 0.5) / (t * aspect), (H + 0.5) / t) + 0.6)
    this.camera.lookAt(0, 0, 0)
    this.camera.updateProjectionMatrix()
    if (Math.abs(W - this.W) > 0.01 || !this.beads) { this.W = W; this.build() }
    this.wake()
  }

  private wake() { if (!this.raf && !this.gone && this.visible) { if (performance.now() - this.last > 100) this.last = performance.now(); this.raf = requestAnimationFrame(this.frame) } }

  private frame = (time: number) => {
    this.raf = 0
    if (this.gone || !this.visible || !this.beads) return
    const dt = Math.min(0.033, (time - this.last) / 1000)
    this.last = time
    let busy = false
    const inH = H - RIM * 2, rowH = inH / ROWS
    this.list.forEach((b, k) => {
      if (b.wait > 0) { b.wait -= dt; busy = true }
      else {
        const before = b.x
        b.speed += ((b.want - b.x) * 190 - b.speed * 21) * dt
        b.x += b.speed * dt
        b.roll += (b.x - before) * 1.6
        b.tint.lerp(b.lost ? LOST : KEPT, 1 - Math.exp(-dt * 9))
        if (Math.abs(b.want - b.x) > 0.001 || Math.abs(b.speed) > 0.01) busy = true
      }
      this.dummy.position.set(b.x, inH / 2 - rowH * (b.row + 0.5), 0.02)
      this.dummy.rotation.x = b.roll
      this.dummy.updateMatrix()
      this.beads.setMatrixAt(k, this.dummy.matrix)
      this.beads.setColorAt(k, b.tint)
    })
    this.beads.instanceMatrix.needsUpdate = true
    if (this.beads.instanceColor) this.beads.instanceColor.needsUpdate = true
    this.lean.lerp(this.mouse, 0.07)
    if (this.lean.distanceTo(this.mouse) > 0.002) busy = true
    this.root.rotation.set(0.16 + this.lean.y * 0.05, -0.13 + this.lean.x * 0.09, 0)
    this.renderer.render(this.scene, this.camera)
    if (busy) this.wake()
  }
}
