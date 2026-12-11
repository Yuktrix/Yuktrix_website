<template>
  <NuxtLayout>
    <section class="on-dark relative overflow-hidden">
      <div class="h-[240px] lg:absolute lg:inset-0 lg:h-auto" aria-hidden="true"><HeroCanvas mode="trader" :lost="37" :risk="6" :hours="0" /></div>
      <div class="wrap relative flex min-h-[60svh] flex-col justify-center py-16 lg:min-h-[80svh]">
        <div class="lg:max-w-[48%]">
          <h1>{{ missing ? t.missingTitle : t.brokenTitle }}</h1>
          <p class="lead mt-5 text-soft">{{ missing ? t.missing : fill(t.broken, { email }) }}</p>
          <div class="mt-8 flex flex-wrap gap-x-7 gap-y-3">
            <button type="button" class="btn-go" @click="clearError({ redirect: '/' })">{{ t.home }}</button>
            <button v-for="l in links" :key="l.to" type="button" class="link min-h-[2.75rem]" @click="clearError({ redirect: l.to })">{{ l.label }}</button>
          </div>
        </div>
      </div>
    </section>
  </NuxtLayout>
</template>

<script setup lang="ts">
import { copy, fill } from '~/data/copy'

const props = defineProps<{ error: { statusCode?: number } }>()
const t = copy.error
const email = useRuntimeConfig().public.contactEmail
const missing = computed(() => props.error?.statusCode === 404)
const links = [{ to: '/services', label: copy.nav.services }, { to: '/projects', label: copy.nav.projects }, { to: '/blog', label: copy.nav.blog }]
useHead({ title: 'Page not found | Yuktrix', meta: [{ name: 'robots', content: 'noindex' }] })
</script>
