<template>
  <div>
    <ShapeHero :title="t.title" :lead="t.lead" shape="slabs" />
    <div class="sticky top-0 z-30 border-y border-line bg-page">
      <div class="wrap flex items-center gap-2 overflow-x-auto py-3">
        <button type="button" class="chip shrink-0" :aria-pressed="!cat" @click="set({ cat: '' })">{{ t.all }}</button>
        <button v-for="c in categories" :key="c.id" type="button" class="chip shrink-0" :aria-pressed="cat === c.id" @click="set({ cat: c.id })">{{ c.label }}</button>
        <button type="button" class="chip shrink-0 lg:ml-auto" :aria-pressed="built" @click="set({ built: !built })">{{ ui.projects.builtOnly }}</button>
      </div>
    </div>
    <section class="section !pt-10">
      <div class="wrap">
        <p class="mb-8 text-soft" aria-live="polite">{{ shown.length === 1 ? ui.projects.one : fill(ui.projects.count, { n: shown.length }) }}</p>
        <TransitionGroup name="grid" tag="div" class="relative grid gap-x-6 gap-y-6 sm:grid-cols-2 sm:gap-y-14 lg:grid-cols-3">
          <ProjectCard v-for="p in shown" :key="p.slug" :project="p" row />
        </TransitionGroup>
      </div>
    </section>
    <LeadSection source="Projects" />
  </div>
</template>

<script setup lang="ts">
import { copy, fill } from '~/data/copy'
import { ui } from '~/data/copy-ui'
import { categories, projects, type Category } from '~/data/projects'
import { useSeo } from '~/composables/useSeo'

const t = copy.projects
useSeo({ ...t.seo, path: '/projects' })
// Filters live in the address, so a filtered list can be shared. Read after load because pages are prebuilt.
const cat = ref<Category | ''>(''), built = ref(false)
const route = useRoute(), router = useRouter()
onMounted(() => {
  const c = String(route.query.kind ?? '')
  if (categories.some((x) => x.id === c)) cat.value = c as Category
  built.value = route.query.built === '1'
})
const set = (v: { cat?: Category | ''; built?: boolean }) => {
  if (v.cat !== undefined) cat.value = v.cat
  if (v.built !== undefined) built.value = v.built
  router.replace({ query: { ...(cat.value && { kind: cat.value }), ...(built.value && { built: '1' }) } })
}
const shown = computed(() => projects.filter((p) => (!cat.value || p.cat === cat.value) && (!built.value || p.built)))
</script>

<style scoped>
.grid-move, .grid-enter-active { transition: transform 0.28s cubic-bezier(.2,.8,.2,1), opacity 0.22s; }
.grid-enter-from { opacity: 0; }
.grid-leave-active { display: none; }
</style>
