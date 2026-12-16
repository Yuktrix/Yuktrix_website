import { BoxGeometry, CanvasTexture, Color, CylinderGeometry, DirectionalLight, Group, HemisphereLight, InstancedMesh, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, NeutralToneMapping, Object3D, PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, SRGBColorSpace, Vector2, WebGLRenderer, type BufferGeometry, type Material, type Texture } from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { glossy } from './parts'

/**
 * A shop shutter over a conveyor. Each parcel is a decision, as tall as the money it involves.
 * The shutter is raised to the owner's limit: what fits under it goes through, the rest waits.
 */
export type ParcelState = 'done' | 'wait' | 'approved' | 'refused'
export interface Parcel { amount: number; hold: boolean; state: ParcelState }

const FOV = 19, WIDE = 0.8, DEEP = 0.95, PITCH = 0.95, GAP = 1, TOP = 3.05, SLAT = 0.135, SLATS = 24, YAW = 0.5
const WAIT = new Color('#e8408a'), DONE = new Color('#7587ff')

/** Rupees to height. Parcels and shutter share it, so the picture can't disagree with the numbers. */
const heightOf = (rupees: number) => (rupees <= 0 ? 0 : 0.5 + (2.05 * Math.log(Math.max(1, rupees / 600))) / Math.log(200000 / 600))
export const short = (n: number) => {
  const cut = (v: number) => String(Number(v.toFixed(v < 100 ? 1 : 0)))
  return n >= 100000 ? `₹${cut(n / 100000)}L` : n >= 1000 ? `₹${cut(n / 1000)}k` : `₹${n}`
}

interface Box { group: Group; body: MeshPhysicalMaterial; h: number; x: number; speed: number; want: number; size: number; show: number; wait: number; state: ParcelState; hold: boolean; amount: number; from: number; around: boolean }

export class Shutter {
  private renderer: WebGLRenderer
  private scene = new Scene()
  private camera = new PerspectiveCamera(FOV, 1, 1, 120)
  private root = new Group()
  private env: Texture
  private fixed: { dispose(): void }[] = []
  private loose: { dispose(): void }[] = []
  private slats: InstancedMesh
  private rail: Mesh
  private sign = new Group()
  private signFace: Mesh<PlaneGeometry, MeshBasicMaterial>
  private boxes: Box[] = []
  private key = ''
  private limit = 0
  private open = 0
  private pan = 0
  private panTo = 0
  private started = false
  private dummy = new Object3D()
  private mouse = new Vector2()
  private lean = new Vector2()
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
    const sun = new DirectionalLight('#ffffff', 2.2), rim = new DirectionalLight('#ffd9c4', 0.9)
    sun.position.set(-5, 9, 8); rim.position.set(8, 3, -3)
    sun.castShadow = true; sun.shadow.mapSize.setScalar(window.innerWidth < 768 ? 1024 : 2048)
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.intensity = 0.6
    Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 8, bottom: -6, near: 1, far: 30 })
    this.scene.add(sun, rim, new HemisphereLight('#ffffff', '#8d9aff', 0.9), this.root)

    const add = (g: BufferGeometry, m: Material, x: number, y: number, z: number, to: Object3D = this.root) => {
      const o = new Mesh(g, m)
      o.position.set(x, y, z); o.castShadow = o.receiveShadow = true
      to.add(o); this.fixed.push(g, m)
      return o
    }
    const white = glossy('#ffffff', { roughness: 0.36, clearcoat: 0.5 }), steel = glossy('#cfd6ff', { roughness: 0.3 })
    // Conveyor. It runs off both sides of the picture.
    const long = 34, rollers = 100, roller = new CylinderGeometry(0.13, 0.13, 1.5, 18).rotateX(Math.PI / 2), rollerSkin = glossy('#4d5bd0', { roughness: 0.4 })
    const track = new InstancedMesh(roller, rollerSkin, rollers)
    for (let i = 0; i < rollers; i++) { this.dummy.position.set((i - rollers / 2) * 0.34, -0.13, 0); this.dummy.updateMatrix(); track.setMatrixAt(i, this.dummy.matrix) }
    track.receiveShadow = true; track.frustumCulled = false
    this.root.add(track); this.fixed.push(roller, rollerSkin, track)
    const side = new RoundedBoxGeometry(long, 0.34, 0.13, 3, 0.06)
    add(side, white, 0, -0.13, 0.82); add(side, white, 0, -0.13, -0.82)
    add(new BoxGeometry(long, 0.05, 1.5), glossy('#151a58', { roughness: 0.7, clearcoat: 0 }), 0, -0.32, 0).castShadow = false
    // Shutter frame
    const post = new RoundedBoxGeometry(0.2, TOP + 0.45, 0.16, 3, 0.05)
    add(post, white, 0, TOP / 2 - 0.1, 0.98); add(post, white, 0, TOP / 2 - 0.1, -0.98)
    add(new RoundedBoxGeometry(0.62, 0.56, 2.3, 4, 0.16), white, 0, TOP + 0.3, 0)
    // The shutter itself: slats that roll up into the box
    const slat = new RoundedBoxGeometry(0.1, SLAT * 0.94, 1.84, 3, 0.045)
    this.slats = new InstancedMesh(slat, steel, SLATS)
    this.slats.castShadow = this.slats.receiveShadow = true; this.slats.frustumCulled = false
    this.root.add(this.slats); this.fixed.push(slat, steel, this.slats)
    this.rail = add(new RoundedBoxGeometry(0.2, 0.13, 1.86, 3, 0.05), glossy('#ff79ad', { roughness: 0.3 }), 0, 0, 0)
    // The sign that says how high it is
    add(new RoundedBoxGeometry(1.06, 0.44, 0.1, 4, 0.1), glossy('#ff79ad', { roughness: 0.4 }), 0, 0, 0, this.sign)
    const face = new PlaneGeometry(1, 0.4), ink = new MeshBasicMaterial({ transparent: true, toneMapped: false })
    this.signFace = new Mesh(face, ink); this.signFace.position.z = 0.056
    this.sign.add(this.signFace); this.sign.position.set(0, 0, 1.12); this.root.add(this.sign); this.fixed.push(face, ink)

    this.size = new ResizeObserver(() => this.resize()); this.size.observe(canvas)
    this.seen = new IntersectionObserver(([e]) => { this.visible = !!e?.isIntersecting; this.wake() }, { threshold: 0.15 }); this.seen.observe(canvas)
    window.addEventListener('pointermove', this.onMove, { passive: true })
    document.fonts?.load('600 40px "Archivo Wide"').then(() => { if (!this.gone) { this.key = ''; if (this.now) this.set(this.now.limit, this.now.list, this.now.none) } }).catch(() => {})
  }

  private now?: { limit: number; list: Parcel[]; none: string }

  set(limit: number, list: Parcel[], none: string) {
    const turned = this.now?.limit !== limit || !this.signFace.material.map
    this.now = { limit, list, none }
    this.limit = limit > 0 ? heightOf(limit) + 0.1 : 0.07
    if (turned || !this.key) {
      this.signFace.material.map?.dispose()
      this.signFace.material.map = this.words(limit > 0 ? short(limit) : none, 250, 100, '#12163f', limit > 0 ? 66 : 42)
      this.signFace.material.needsUpdate = true
    }
    const key = list.map((p) => `${p.amount}${p.hold}`).join()
    const fresh = key !== this.key
    if (fresh) this.fill(list)
    this.key = key
    list.forEach((p, i) => {
      const b = this.boxes[i]!
      if (b.state !== p.state) { b.around = p.state === 'approved' || (b.state === 'approved' && p.state === 'wait'); b.from = b.x }
      b.state = p.state
    })
    const by = (a: Box, b: Box) => Number(a.hold) - Number(b.hold) || a.amount - b.amount
    const waiting = this.boxes.filter((b) => b.state === 'wait').sort(by)
    const through = [...this.boxes.filter((b) => b.state === 'done').sort((a, b) => b.amount - a.amount), ...this.boxes.filter((b) => b.state === 'approved')]
    waiting.forEach((b, i) => { b.want = -GAP - i * PITCH }); through.forEach((b, i) => { b.want = GAP + i * PITCH })
    this.panTo = ((through.length ? GAP + (through.length - 1) * PITCH : 0.5) - (waiting.length ? GAP + (waiting.length - 1) * PITCH : 0.5)) / 2
    if (fresh) this.boxes.forEach((b, i) => { b.x = b.want; b.wait = this.started ? i * 0.05 : 0.2 + i * 0.09; b.around = false })
    if (!this.started) { this.pan = this.panTo; this.open = this.still ? this.limit : 0.07 }
    this.started = true
    if (this.still) { this.open = this.limit; this.pan = this.panTo; this.boxes.forEach((b) => { b.x = b.want; b.wait = 0; b.around = false; b.show = b.state === 'refused' ? 0 : 1; b.body.color.copy(b.state === 'wait' ? WAIT : DONE) }) }
    this.wake()
  }

  destroy() {
    this.gone = true
    cancelAnimationFrame(this.raf)
    this.size.disconnect(); this.seen.disconnect()
    window.removeEventListener('pointermove', this.onMove)
    this.loose.forEach((p) => p.dispose()); this.fixed.forEach((p) => p.dispose()); this.signFace.material.map?.dispose(); this.env.dispose(); this.renderer.dispose()
  }

  private words(text: string, w: number, h: number, colour: string, px: number) {
    const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2
    const g = c.getContext('2d')!
    g.scale(2, 2); g.fillStyle = colour; g.textAlign = 'center'; g.textBaseline = 'middle'
    g.font = `650 ${px}px "Archivo Wide", "Archivo Text", sans-serif`
    g.fillText(text, w / 2, h / 2 + px * 0.05, w * 0.94)
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8
    return t
  }

  private fill(list: Parcel[]) {
    this.loose.forEach((p) => p.dispose()); this.loose = []
    this.boxes.forEach((b) => this.root.remove(b.group))
    this.boxes = list.map((p) => {
      const h = heightOf(p.amount), group = new Group()
      const g = new RoundedBoxGeometry(WIDE, h, DEEP, 4, 0.08), body = glossy('#ffffff', { roughness: 0.34, clearcoat: 0.7 }) as MeshPhysicalMaterial
      body.color.copy(p.state === 'wait' ? WAIT : DONE)
      const box = new Mesh(g, body); box.position.y = h / 2; box.castShadow = box.receiveShadow = true
      const map = this.words(short(p.amount), 200, 100, '#ffffff', 58), face = new PlaneGeometry(WIDE * 0.96, WIDE * 0.48), ink = new MeshBasicMaterial({ map, transparent: true, toneMapped: false })
      const label = new Mesh(face, ink); label.position.set(0, p.hold ? h - 0.25 : h / 2, DEEP / 2 + 0.006)
      group.add(box, label); this.loose.push(g, body, map, face, ink)
      if (p.hold) { // Strapped shut: a person always opens this one
        const strap = new RoundedBoxGeometry(WIDE + 0.05, 0.14, DEEP + 0.05, 2, 0.03), skin = glossy('#ffffff', { roughness: 0.4 })
        const band = new Mesh(strap, skin); band.position.y = Math.max(0.12, h * 0.32); band.castShadow = true
        group.add(band); this.loose.push(strap, skin)
      }
      this.root.add(group)
      return { group, body, h, x: 0, speed: 0, want: 0, size: 0, show: 0, wait: 0, state: p.state, hold: p.hold, amount: p.amount, from: 0, around: false }
    })
  }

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
    const aspect = w / h, t = 2 * Math.tan((FOV * Math.PI) / 360)
    const far = Math.max(7.5 / (t * aspect), 4.9 / t) + 1
    this.camera.aspect = aspect
    this.camera.position.set(0, 1.5 + far * 0.24, far * 0.97)
    this.camera.lookAt(0, 1.5, 0)
    this.camera.updateProjectionMatrix()
    this.wake()
  }

  private wake() { if (!this.raf && !this.gone && this.visible) { if (performance.now() - this.last > 100) this.last = performance.now(); this.raf = requestAnimationFrame(this.frame) } }

  private frame = (time: number) => {
    this.raf = 0
    if (this.gone || !this.visible || !this.boxes.length) return
    const dt = Math.min(0.033, (time - this.last) / 1000), ease = (k: number) => 1 - Math.exp(-dt * k)
    this.last = time
    let busy = false
    // The shutter never comes down on a parcel that's still passing.
    const under = Math.max(0, ...this.boxes.filter((b) => !b.around && b.show > 0.5 && (Math.abs(b.x) < 0.62 || b.x * b.want < 0) && (b.x < 0 ? b.state === 'done' : true)).map((b) => (b.x * b.want < 0 || Math.abs(b.x) < 0.62 ? b.h + 0.1 : 0)))
    const goal = Math.max(this.limit, under)
    this.open += (goal - this.open) * ease(7)
    if (Math.abs(goal - this.open) > 0.002) busy = true

    for (const b of this.boxes) {
      const shown = b.state === 'refused' ? 0 : 1
      if (b.wait > 0) { b.wait -= dt; busy = true }
      else {
        b.show += (shown - b.show) * ease(9)
        if (Math.abs(shown - b.show) > 0.002) busy = true
        const blocked = !b.around && b.x * b.want < 0 && this.open < b.h + 0.03
        const to = blocked ? Math.sign(b.x) * GAP : b.want
        b.speed += ((to - b.x) * 46 - b.speed * 13) * dt
        b.x += b.speed * dt
        if (Math.abs(to - b.x) > 0.002 || Math.abs(b.speed) > 0.01 || blocked) busy = true
        else if (b.around) b.around = false
        b.body.color.lerp(b.state === 'wait' ? WAIT : DONE, b.state === 'done' && b.x < 0 ? 0 : ease(6))
        if (b.state === 'done' && b.x < 0) busy = true
      }
      // Approved by hand: carried round the front of the shutter
      const q = b.around && b.want !== b.from ? Math.min(1, Math.max(0, (b.x - b.from) / (b.want - b.from))) : 0
      b.group.position.set(b.x, Math.sin(q * Math.PI) * 0.35, Math.sin(q * Math.PI) * 2)
      b.group.scale.setScalar(Math.max(0.0001, b.show)); b.group.visible = b.show > 0.01
    }
    for (let i = 0; i < SLATS; i++) {
      const y = this.open + 0.12 + (i + 0.5) * SLAT
      this.dummy.position.set(0, Math.min(y, TOP + 0.2), 0); this.dummy.updateMatrix(); this.slats.setMatrixAt(i, this.dummy.matrix)
    }
    this.slats.instanceMatrix.needsUpdate = true
    this.rail.position.y = this.open + 0.06
    this.sign.position.y = this.open + 0.2
    this.pan += (this.panTo - this.pan) * ease(4)
    if (Math.abs(this.panTo - this.pan) > 0.003) busy = true
    this.lean.lerp(this.mouse, 0.07)
    if (this.lean.distanceTo(this.mouse) > 0.002) busy = true
    const yaw = YAW + this.lean.x * 0.07
    this.root.rotation.y = yaw
    this.root.position.set(-this.pan * Math.cos(yaw), 0, this.pan * Math.sin(yaw))
    this.renderer.render(this.scene, this.camera)
    if (busy) this.wake()
  }
}
