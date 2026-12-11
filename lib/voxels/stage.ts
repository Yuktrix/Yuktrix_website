import {
  Color, DirectionalLight, DynamicDrawUsage, Group, HemisphereLight, InstancedMesh, Mesh,
  MeshStandardMaterial, NeutralToneMapping, PCFSoftShadowMap, PerspectiveCamera, Plane,
  PlaneGeometry, Raycaster, Scene, ShadowMaterial, Vector2, Vector3, WebGLRenderer,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { COUNT, SHAPES, orderOf, type Block, type Shape, type ShapeName } from './shapes'

const ramp = (stops: string[]) => stops.map((s) => new Color(s))
/** Colour ramps for light and dark backgrounds */
const LIGHT = ramp(['#262d86', '#6b7fe8', '#e0591f'])
const DARK = ramp(['#4450c0', '#a9b7ff', '#ff9a62'])

/** A long lens keeps upright edges upright. Distance is worked out so objects stay the same size. */
const FOV = 17, AWAY = 13 * Math.tan(Math.PI / 12) / Math.tan((FOV * Math.PI) / 360)

const block = (): Block => ({ x: 0, y: 0, z: 0, sx: 0, sy: 0, sz: 0, c: 0 })
const ease = (f: number) => f * f * (3 - 2 * f)
const mix = (a: number, b: number, f: number) => a + (b - a) * f

export interface StageOptions {
  shape: ShapeName
  /** 0 = on a light background, 1 = on a dark one */
  dark?: number
  /** Where the object sits, as a fraction of the canvas. Wide and narrow screens. */
  wide?: [x: number, y: number, zoom: number]
  narrow?: [x: number, y: number, zoom: number]
  still?: boolean
}

export class VoxelStage {
  private renderer: WebGLRenderer
  private scene = new Scene()
  private camera = new PerspectiveCamera(FOV, 1, 1, 160)
  private group = new Group()
  private mesh: InstancedMesh
  private floor: Mesh<PlaneGeometry, ShadowMaterial>
  private ray = new Raycaster()
  private ground = new Plane(new Vector3(0, 1, 0), 0.6)
  private mouse = new Vector2()
  private lean = new Vector2()
  private target = { x: 0, z: 0, power: 0 }
  private pointer = { x: 0, z: 0, power: 0 }
  private from: ShapeName
  private to: ShapeName
  private f = 0
  private tweenStart = -1
  private tweenTime = 1
  private darkness: number
  private born = -1
  private raf = 0
  private visible = true
  private small = false
  private seen: IntersectionObserver
  private size: ResizeObserver
  private a = block()
  private b = block()
  private readonly still: boolean

  constructor(private canvas: HTMLCanvasElement, private opts: StageOptions) {
    this.still = !!opts.still
    this.from = this.to = opts.shape
    this.darkness = opts.dark ?? 0
    this.small = window.innerWidth < 768

    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
    this.renderer.toneMapping = NeutralToneMapping
    this.renderer.toneMappingExposure = 1.08
    this.renderer.shadowMap.enabled = !this.small
    this.renderer.shadowMap.type = PCFSoftShadowMap

    this.camera.position.set(0, 0.4, AWAY)
    this.camera.lookAt(0, 0, 0)

    const sun = new DirectionalLight('#ffffff', 2.6)
    sun.position.set(-3, 9, 4)
    sun.castShadow = !this.small
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.bias = -0.0006
    sun.shadow.normalBias = 0.03
    sun.shadow.intensity = 0.55
    Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 24 })
    const rim = new DirectionalLight('#ffd2b8', 1.1)
    rim.position.set(6, 2, -4)
    const front = new DirectionalLight('#e6eaff', 0.9)
    front.position.set(1, 1, 9)
    this.scene.add(front, new HemisphereLight('#ffffff', '#c3caf3', 2.1), sun, rim, this.group)

    this.mesh = new InstancedMesh(
      new RoundedBoxGeometry(1, 1, 1, this.small ? 1 : 2, 0.07),
      new MeshStandardMaterial({ roughness: 0.42, metalness: 0.05 }),
      COUNT,
    )
    this.mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    this.mesh.frustumCulled = false
    this.mesh.castShadow = this.mesh.receiveShadow = !this.small
    this.mesh.setColorAt(0, new Color())
    this.mesh.instanceColor!.setUsage(DynamicDrawUsage)

    this.floor = new Mesh(new PlaneGeometry(40, 40), new ShadowMaterial({ color: '#12163f', opacity: 0.16 }))
    this.floor.rotation.x = -Math.PI / 2
        this.floor.receiveShadow = true
    this.group.add(this.mesh, this.floor)
    this.floor.visible = !this.small

    this.size = new ResizeObserver(() => this.resize())
    this.size.observe(canvas)
    this.seen = new IntersectionObserver(([e]) => { this.visible = !!e?.isIntersecting; this.wake() })
    this.seen.observe(canvas)
    window.addEventListener('pointermove', this.onMove, { passive: true })
    canvas.addEventListener('pointerdown', this.onTap, { passive: true })
    this.resize()
    this.wake()
  }

  /** Scroll-driven: show a blend of two shapes. */
  blend(from: ShapeName, to: ShapeName, f: number) {
    this.from = from; this.to = to
    this.f = this.still ? Math.round(f) : f
    this.tweenStart = -1
    if (this.still) this.wake()
  }

  /** Time-driven: turn into another shape. */
  morph(to: ShapeName, seconds = 1.5) {
    if (to === this.to && this.tweenStart < 0 && this.f >= 1) return
    if (this.still) return this.blend(to, to, 1)
    this.from = this.f > 0.5 ? this.to : this.from
    this.to = to; this.f = 0
    this.tweenStart = performance.now(); this.tweenTime = seconds * 1000
  }

  setDark(k: number) { this.darkness = k; if (this.still) this.wake() }

  destroy() {
    cancelAnimationFrame(this.raf); this.raf = -1
    this.size.disconnect(); this.seen.disconnect()
    window.removeEventListener('pointermove', this.onMove)
    this.canvas.removeEventListener('pointerdown', this.onTap)
    this.mesh.geometry.dispose(); (this.mesh.material as MeshStandardMaterial).dispose()
    this.mesh.dispose(); this.floor.geometry.dispose(); this.floor.material.dispose()
    this.renderer.dispose()
  }

  private wake() {
    if (this.raf > 0 || this.raf === -1 || !this.visible) return
    this.raf = requestAnimationFrame(this.frame)
  }

  /** On touch there's no hover, so a tap sends one ripple that fades. */
  private onTap = (e: PointerEvent) => {
    if (e.pointerType !== 'touch' || this.still) return
    this.aim(e)
    setTimeout(() => { this.target.power = 0 }, 450)
  }

  private onMove = (e: PointerEvent) => {
    if (this.visible && !this.still && e.pointerType !== 'touch') this.aim(e)
  }

  private aim(e: PointerEvent) {
    const r = this.canvas.getBoundingClientRect()
    this.mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
    this.ray.setFromCamera(this.mouse, this.camera)
    const origin = this.group.worldToLocal(this.ray.ray.origin.clone())
    const ahead = this.group.worldToLocal(this.ray.ray.origin.clone().add(this.ray.ray.direction))
    this.ray.ray.set(origin, ahead.sub(origin).normalize())
    const hit = this.ray.ray.intersectPlane(this.ground, new Vector3())
    const inside = !!hit && Math.abs(hit.x) < 4 && Math.abs(hit.z) < 4
    if (hit && inside) { this.target.x = hit.x; this.target.z = hit.z }
    this.target.power = inside ? 1 : 0
  }

  private resize() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight
    if (!w || !h) return
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.small ? 1.5 : 2))
    this.renderer.setSize(w, h, false)
    const narrow = w < 900
    const [x, y, zoom] = (narrow ? this.opts.narrow : this.opts.wide) ?? [0, 0, 1]
    this.camera.aspect = w / h
    // Keep the object fully in frame however tall or narrow the canvas is.
    const fit = Math.max(1, 1.05 / this.camera.aspect)
    this.camera.position.z = (AWAY * fit) / zoom
    this.camera.setViewOffset(w, h, -x * w, -y * h, w, h)
    this.camera.updateProjectionMatrix()
    if (this.still) this.wake()
  }

  private frame = (now: number) => {
    this.raf = 0
    if (!this.visible) return
    if (this.born < 0) this.born = now
    const t = this.still ? 4 : now / 1000
    if (this.tweenStart >= 0) {
      this.f = Math.min(1, (now - this.tweenStart) / this.tweenTime)
      if (this.f === 1) this.tweenStart = -1
    }
    for (const k of ['x', 'z', 'power'] as const) this.pointer[k] = mix(this.pointer[k], this.target[k], k === 'power' ? 0.06 : 0.14)
    this.lean.x = mix(this.lean.x, this.mouse.x, 0.04)
    this.lean.y = mix(this.lean.y, this.mouse.y, 0.04)

    const A: Shape = SHAPES[this.from], B: Shape = SHAPES[this.to]
    const whole = ease(this.f), intro = this.still ? 1 : Math.min(1, (now - this.born) / 1600)
    const s = mix(A.scale ?? 1, B.scale ?? 1, whole)
    this.group.rotation.set(
      mix(A.rx, B.rx, whole) - this.lean.y * 0.06,
      mix(A.ry, B.ry, whole) + this.lean.x * 0.16 + (this.still ? 0 : Math.sin(t * 0.22) * 0.07),
      0,
    )
    this.group.scale.setScalar(s)
    this.floor.position.y = mix(A.floor ?? -2.35, B.floor ?? -2.35, whole) - 0.01
    this.floor.material.opacity = mix(0.16, 0.34, this.darkness)

    const m = this.mesh.instanceMatrix.array as Float32Array
    const col = this.mesh.instanceColor!.array as Float32Array
    const a = this.a, b = this.b
    const from = this.f >= 1 ? B : A, moving = this.f > 0 && this.f < 1 && this.from !== this.to
    const orderA = moving ? orderOf(this.from) : undefined, orderB = moving ? orderOf(this.to) : undefined
    for (let i = 0; i < COUNT; i++) {
      const o = a, sweep = i / COUNT
      from.place(orderA ? orderA[i]! : i, t, a, this.pointer)
      if (orderB) {
        // The change sweeps across from left to right.
        B.place(orderB[i]!, t, b, this.pointer)
        const k = ease(Math.min(1, Math.max(0, this.f * 1.5 - sweep * 0.5))), slim = 1 - 0.45 * Math.sin(Math.PI * k)
        a.x = mix(a.x, b.x, k); a.y = mix(a.y, b.y, k); a.z = mix(a.z, b.z, k)
        a.sx = mix(a.sx, b.sx, k) * slim; a.sy = mix(a.sy, b.sy, k) * slim; a.sz = mix(a.sz, b.sz, k) * slim; a.c = mix(a.c, b.c, k)
      }
      const g = intro < 1 ? ease(Math.min(1, Math.max(0, intro * 1.6 - (a.x + 3) * 0.1))) : 1, j = i * 16
      m[j] = o.sx * g; m[j + 1] = 0; m[j + 2] = 0; m[j + 3] = 0
      m[j + 4] = 0; m[j + 5] = o.sy * g; m[j + 6] = 0; m[j + 7] = 0
      m[j + 8] = 0; m[j + 9] = 0; m[j + 10] = o.sz * g; m[j + 11] = 0
      m[j + 12] = o.x; m[j + 13] = o.y - (1 - g) * 0.8; m[j + 14] = o.z; m[j + 15] = 1
      const c = o.c, lo = c < 0.5 ? 0 : 1, q = c < 0.5 ? c * 2 : c * 2 - 1, d = this.darkness
      const l0 = LIGHT[lo]!, l1 = LIGHT[lo + 1]!, d0 = DARK[lo]!, d1 = DARK[lo + 1]!
      col[i * 3] = mix(mix(l0.r, l1.r, q), mix(d0.r, d1.r, q), d)
      col[i * 3 + 1] = mix(mix(l0.g, l1.g, q), mix(d0.g, d1.g, q), d)
      col[i * 3 + 2] = mix(mix(l0.b, l1.b, q), mix(d0.b, d1.b, q), d)
    }
    this.mesh.instanceMatrix.needsUpdate = true
    this.mesh.instanceColor!.needsUpdate = true
    this.renderer.render(this.scene, this.camera)
    if (!this.still) this.wake()
  }
}
