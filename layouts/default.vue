<template>
  <div class="flex min-h-screen flex-col">
    <a href="#main" class="fixed left-4 top-2 z-[100] -translate-y-20 rounded-xl bg-picked px-4 py-3 font-semibold text-picked-text focus:translate-y-0">{{ copy.nav.skip }}</a>
    <SiteHeader />
    <main id="main" class="flex-grow"><slot /></main>
    <AppFooter />
    <LeadBar />
  </div>
</template>

<script setup lang="ts">
import { copy } from '~/data/copy'
import { useAudience } from '~/composables/useLead'

const audience = useAudience()
const route = useRoute()
onMounted(() => {
  const asked = route.query.for === 'business' || route.query.for === 'trader' ? route.query.for : sessionStorage.getItem('audience')
  if (asked === 'business' || asked === 'trader') audience.value = asked
})
watch(audience, (a) => sessionStorage.setItem('audience', a))
</script>
