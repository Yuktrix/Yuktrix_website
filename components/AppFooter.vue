<template>
  <footer class="on-dark !bg-deepest pb-24 pt-16 lg:pb-12">
    <div class="wrap">
      <div class="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_0.7fr]">
        <div>
          <div class="flex items-center gap-3"><img src="/logo-mark.png" alt="" width="40" height="40" class="h-10 w-10 object-contain"><span class="wide text-xl font-semibold">Yuktrix</span></div>
          <p class="mt-4 max-w-xs text-soft">{{ t.line }}</p>
          <p class="mt-4 text-soft">{{ t.place }}<br><a :href="`mailto:${email}`" class="underline underline-offset-4">{{ email }}</a></p>
        </div>
        <nav v-for="g in groups" :key="g.label" :aria-label="g.label">
          <p class="mb-2 font-semibold">{{ g.label }}</p>
          <NuxtLink v-for="s in g.items" :key="s.slug" :to="`/services/${s.slug}`" class="foot">{{ s.name }}</NuxtLink>
        </nav>
        <nav aria-label="Yuktrix">
          <p class="mb-2 font-semibold">Yuktrix</p>
          <NuxtLink v-for="l in links" :key="l.to" :to="l.to" class="foot">{{ l.label }}</NuxtLink>
          <a href="https://www.linkedin.com/company/yuktrixin/" target="_blank" rel="noopener" class="foot">LinkedIn</a>
          <a href="https://www.instagram.com/yuktrix/" target="_blank" rel="noopener" class="foot">Instagram</a>
        </nav>
      </div>
      <p class="mt-12 max-w-4xl border-t border-line pt-8 text-[0.9375rem] text-soft">{{ t.legal }}</p>
      <div class="mt-6 flex flex-wrap gap-x-6 text-[0.9375rem] text-soft">
        <span class="py-2">{{ fill(t.rights, { year: new Date().getFullYear() }) }}</span>
        <NuxtLink to="/privacy" class="py-2 hover:underline">{{ t.privacy }}</NuxtLink>
        <NuxtLink to="/terms" class="py-2 hover:underline">{{ t.terms }}</NuxtLink>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { copy, fill } from '~/data/copy'
import { software, trading } from '~/data/services'

const t = copy.footer, n = copy.nav
const email = useRuntimeConfig().public.contactEmail
const groups = [{ label: n.trading, items: trading }, { label: n.software, items: software }]
const links = [
  { to: '/assistant', label: n.assistant }, { to: '/projects', label: n.projects }, { to: '/strategies', label: n.strategies }, { to: '/tools', label: n.tools }, { to: '/about', label: n.about },
  { to: '/blog', label: n.blog }, { to: '/faq', label: n.faq }, { to: '/contact', label: n.book },
]
</script>

<style scoped>
.foot { @apply block py-1.5 text-soft underline-offset-4 hover:text-ink hover:underline; }
</style>
