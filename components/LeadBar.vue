<template>
  <Transition name="bar">
    <div v-if="show" class="on-light fixed inset-x-0 bottom-0 z-40 border-t border-line bg-page p-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] shadow-float lg:hidden">
      <div class="flex gap-2.5">
        <a v-if="whatsapp()" :href="whatsapp()" target="_blank" rel="noopener" class="btn-line flex-1">{{ ui.form.chat }}</a>
        <NuxtLink to="/contact" class="btn-go flex-[2]">{{ copy.nav.book }}</NuxtLink>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { copy } from '~/data/copy'
import { ui } from '~/data/copy-ui'
import { useWhatsapp } from '~/composables/useLead'

const whatsapp = useWhatsapp()
const show = ref(false)
const check = () => {
  const typing = document.activeElement?.matches('input:not([type=range]), textarea')
  const nearForm = [...document.querySelectorAll('[data-lead-form], [data-hide-bar]')].some((f) => {
    const r = f.getBoundingClientRect()
    return r.top < innerHeight && r.bottom > 0
  })
  show.value = scrollY > innerHeight * 0.8 && !typing && !nearForm
}
onMounted(() => { addEventListener('scroll', check, { passive: true }); addEventListener('focusin', check); addEventListener('focusout', check) })
onBeforeUnmount(() => { removeEventListener('scroll', check); removeEventListener('focusin', check); removeEventListener('focusout', check) })
</script>

<style scoped>
.bar-enter-active, .bar-leave-active { transition: transform 0.28s cubic-bezier(.2,.8,.2,1); }
.bar-enter-from, .bar-leave-to { transform: translateY(110%); }
</style>
