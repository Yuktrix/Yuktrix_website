import Lenis from 'lenis'

/** Smooth wheel scrolling on desktop. Phones keep their own scrolling. */
export default defineNuxtPlugin((nuxt) => {
  if (matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)').matches) return
  const lenis = new Lenis({ lerp: 0.12, anchors: true })
  const tick = (t: number) => { lenis.raf(t); requestAnimationFrame(tick) }
  requestAnimationFrame(tick)
  nuxt.hook('page:finish', () => { lenis.resize() })
})
