import { ExtrudeGeometry, MeshPhysicalMaterial, Shape } from 'three'

/** The look shared by every 3D object on the site: glossy, rounded, friendly. */
export const glossy = (color: string, extra = {}) => new MeshPhysicalMaterial({ color, roughness: 0.28, clearcoat: 0.9, clearcoatRoughness: 0.18, ...extra })

/** A flat panel with rounded corners and soft edges. */
export const panel = (w: number, h: number, d: number, r: number) => {
  const s = new Shape(), x = w / 2 - r, y = h / 2 - r
  s.absarc(x, y, r, 0, Math.PI / 2); s.absarc(-x, y, r, Math.PI / 2, Math.PI)
  s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5); s.absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2)
  return new ExtrudeGeometry(s, { depth: d, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4, curveSegments: 16 }).translate(0, 0, -d / 2)
}
