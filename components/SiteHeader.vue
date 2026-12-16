<template>
  <header class="on-light sticky top-0 z-50 transition-transform duration-300" :class="hidden && !menu && !sheet ? '-translate-y-full' : ''" @keydown.esc="closeAll">
    <div class="border-b bg-page transition-colors" :class="scrolled || menu ? 'border-line' : 'border-transparent'">
      <div class="wrap flex h-16 items-center gap-5 xl:gap-8 lg:h-[4.75rem]">
        <NuxtLink to="/" class="mr-auto flex min-h-[2.75rem] items-center gap-3" aria-label="Yuktrix, home">
          <span class="grid h-10 w-10 place-items-center rounded-[10px] bg-night"><img src="/logo-mark.png" alt="" width="32" height="32" class="h-8 w-8 object-contain"></span>
          <span class="wide text-xl font-semibold tracking-tight">Yuktrix</span>
        </NuxtLink>

        <nav class="hidden items-center gap-1 lg:flex" aria-label="Main">
          <div @mouseenter="hover(true)" @mouseleave="hover(false)">
            <button ref="menuButton" type="button" class="nav-item gap-1.5" :aria-expanded="menu" aria-controls="services-menu" @click="menu = !menu">
              {{ t.services }}
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" class="transition-transform" :class="menu && 'rotate-180'" aria-hidden="true"><path d="m2 4 4 4 4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
            </button>
            <Transition name="drop">
              <div v-if="menu" id="services-menu" class="absolute inset-x-0 top-full border-b border-line bg-page shadow-float">
                <div class="wrap grid grid-cols-[1fr_1fr_20rem] gap-10 py-8">
                  <div v-for="g in groups" :key="g.label">
                    <p class="mb-2 px-3 font-semibold">{{ g.label }}</p>
                    <NuxtLink v-for="s in g.items" :key="s.slug" :to="`/services/${s.slug}`" class="block rounded-xl px-3 py-2 transition-colors hover:bg-tint focus-visible:bg-tint" @mouseenter="shape = s.shape" @focus="shape = s.shape">
                      <span class="block font-semibold">{{ s.name }}</span>
                      <span class="more block text-[0.9375rem] leading-snug text-soft">{{ s.short }}</span>
                    </NuxtLink>
                  </div>
                  <div class="on-dark flex flex-col rounded-panel p-2">
                    <div class="min-h-0 flex-1"><VoxelCanvas :shape="shape" dark /></div>
                    <NuxtLink to="/services" class="m-3 btn-go">{{ t.allServices }}</NuxtLink>
                  </div>
                </div>
              </div>
            </Transition>
          </div>
          <NuxtLink to="/assistant" class="nav-item">{{ t.assistant }}</NuxtLink>
          <NuxtLink to="/projects" class="nav-item">{{ t.projects }}</NuxtLink>
          <NuxtLink to="/strategies" class="nav-item">{{ t.strategies }}</NuxtLink>
          <NuxtLink to="/tools" class="nav-item">{{ t.tools }}</NuxtLink>
          <NuxtLink to="/about" class="nav-item max-xl:!hidden">{{ t.about }}</NuxtLink>
        </nav>
        <NuxtLink to="/contact" class="btn-go hidden !min-h-[2.75rem] whitespace-nowrap lg:inline-flex">{{ t.book }}</NuxtLink>
        <button ref="sheetButton" type="button" class="min-h-[2.75rem] px-2 font-semibold lg:hidden" :aria-expanded="sheet" aria-controls="phone-menu" @click="sheet = true">{{ t.menu }}</button>
      </div>
    </div>
  </header>

  <Teleport to="body">
    <Transition name="sheet">
      <div v-if="sheet" id="phone-menu" ref="sheetEl" role="dialog" aria-modal="true" :aria-label="t.menu" class="on-light fixed inset-0 z-[60] flex flex-col bg-page lg:hidden" @keydown.esc="sheet = false" @keydown.tab="trap">
        <div class="wrap flex h-16 shrink-0 items-center justify-between">
          <span class="flex items-center gap-3">
            <span class="grid h-10 w-10 place-items-center rounded-[10px] bg-night"><img src="/logo-mark.png" alt="" width="32" height="32" class="h-8 w-8 object-contain"></span>
            <span class="wide text-xl font-semibold tracking-tight">Yuktrix</span>
          </span>
          <button type="button" class="min-h-[2.75rem] px-2 font-semibold" @click="sheet = false">{{ t.close }}</button>
        </div>
        <div class="flex-1 overflow-y-auto overscroll-contain px-5 pb-6">
          <details v-for="(g, i) in groups" :key="g.label" class="border-b border-line" :open="i === 0">
            <summary class="flex min-h-[3.5rem] cursor-pointer items-center justify-between text-lg font-semibold">{{ g.label }}<span class="plus" aria-hidden="true" /></summary>
            <div class="pb-3">
              <NuxtLink v-for="s in g.items" :key="s.slug" :to="`/services/${s.slug}`" class="flex min-h-[2.75rem] items-center text-soft">{{ s.name }}</NuxtLink>
            </div>
          </details>
          <NuxtLink v-for="l in links" :key="l.to" :to="l.to" class="flex min-h-[3.5rem] items-center border-b border-line text-lg font-semibold">{{ l.label }}</NuxtLink>
        </div>
        <div class="border-t border-line p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"><NuxtLink to="/contact" class="btn-go w-full">{{ t.book }}</NuxtLink></div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { copy } from '~/data/copy'
import { software, trading } from '~/data/services'
import type { ShapeName } from '~/lib/voxels/shapes'

const t = copy.nav
const groups = [{ label: t.trading, items: trading }, { label: t.software, items: software }]
const links = [
  { to: '/assistant', label: t.assistant }, { to: '/services', label: t.allServices }, { to: '/projects', label: t.projects }, { to: '/strategies', label: t.strategies }, { to: '/tools', label: t.tools },
  { to: '/about', label: t.about }, { to: '/blog', label: t.blog }, { to: '/faq', label: t.faq },
]
const menu = ref(false), sheet = ref(false), scrolled = ref(false), hidden = ref(false)
const shape = ref<ShapeName>('hill')
const menuButton = ref<HTMLElement>(), sheetButton = ref<HTMLElement>(), sheetEl = ref<HTMLElement>()

let timer: ReturnType<typeof setTimeout> | undefined
const hover = (on: boolean) => {
  if (!matchMedia('(hover: hover)').matches) return
  clearTimeout(timer)
  timer = setTimeout(() => { menu.value = on }, on ? 120 : 220)
}
const closeAll = () => { if (menu.value) { menu.value = false; menuButton.value?.focus() } }
const route = useRoute()
watch(() => route.fullPath, () => { menu.value = false; sheet.value = false })

watch(sheet, async (open) => {
  document.documentElement.style.overflow = open ? 'hidden' : ''
  if (open) {
    await nextTick()
    sheetEl.value?.querySelector<HTMLElement>('button')?.focus()
  } else if (sheetButton.value?.offsetParent) sheetButton.value.focus({ preventScroll: true })
})
const trap = (e: KeyboardEvent) => {
  const items = [...(sheetEl.value?.querySelectorAll<HTMLElement>('a, button, summary') ?? [])].filter((x) => x.offsetParent)
  const first = items[0], last = items.at(-1)
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus() }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus() }
}
let lastY = 0
const onScroll = () => {
  const y = window.scrollY
  scrolled.value = y > 8
  if (Math.abs(y - lastY) > 8) { hidden.value = y > lastY && y > 160; lastY = y; if (hidden.value) menu.value = false }
}
onMounted(() => { window.addEventListener('scroll', onScroll, { passive: true }); onScroll() })
onBeforeUnmount(() => { window.removeEventListener('scroll', onScroll); document.documentElement.style.overflow = '' })
</script>

<style scoped>
.nav-item { @apply inline-flex min-h-[2.75rem] items-center whitespace-nowrap rounded-xl px-2.5 font-semibold transition-colors hover:bg-tint xl:px-3.5; }
/* Names only, when the screen can't hold ten descriptions */
@media (max-width: 1279px), (max-height: 839px) { .more { display: none; } }
.nav-item.router-link-active { @apply text-iris; }
.drop-enter-active, .drop-leave-active { transition: opacity 0.18s ease, transform 0.22s cubic-bezier(.2,.8,.2,1); }
.drop-enter-from, .drop-leave-to { opacity: 0; transform: translateY(-6px); }
.sheet-enter-active, .sheet-leave-active { transition: transform 0.3s cubic-bezier(.2,.8,.2,1); }
.sheet-enter-from, .sheet-leave-to { transform: translateX(100%); }
summary::-webkit-details-marker { display: none; }
</style>
