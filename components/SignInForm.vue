<template>
  <form novalidate @submit.prevent="submit">
    <h2 class="!text-2xl outline-none" :class="!small && 'sm:!text-3xl'" tabindex="-1">{{ title }}</h2>
    <p class="mt-2 text-soft">{{ body }}</p>
    <div class="grid" :class="small ? 'mt-4 gap-3' : 'mt-6 gap-4'">
      <FormField v-model="name" :label="t.name" name="name" autocomplete="name" :error="errors.name" />
      <p class="-mb-2 text-soft">{{ t.either }}</p>
      <FormField v-model="phone" :label="t.phone" name="tel" type="tel" inputmode="tel" autocomplete="tel-national" prefix="+91" :error="errors.phone" />
      <FormField v-model="mail" :label="t.mail" name="email" type="email" inputmode="email" autocomplete="email" :error="errors.mail" />
    </div>
    <p v-if="errors.either" role="alert" class="mt-3 font-medium text-bad">{{ errors.either }}</p>
    <button type="submit" class="btn-go mt-5 w-full">{{ button }}</button>
    <slot />
    <p class="mt-4 text-[0.9375rem] leading-snug text-soft">{{ consent[0] }}<NuxtLink to="/privacy" class="link">{{ t.privacy }}</NuxtLink>{{ consent[1] }}</p>
  </form>
</template>

<script setup lang="ts">
import { toolCopy } from '~/data/tools'
import { cleanPhone } from '~/composables/useLead'
import { useMember } from '~/composables/useMember'

const props = defineProps<{ title: string; body: string; button: string; source: string; about: 'tools' | 'strategies'; small?: boolean }>()
const emit = defineEmits<{ done: [] }>()
const t = toolCopy.signIn, consent = t.consent.split('{link}')
const { join } = useMember()
const name = ref(''), phone = ref(''), mail = ref('')
const errors = reactive({ name: '', phone: '', mail: '', either: '' })

const submit = (e: Event) => {
  const form = e.target as HTMLFormElement, p = cleanPhone(phone.value), m = mail.value.trim()
  Object.assign(errors, {
    name: name.value.trim() ? '' : t.errors.name,
    phone: phone.value.trim() && !p ? t.errors.phone : '',
    mail: m && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m) ? t.errors.mail : '',
    either: !phone.value.trim() && !m ? t.errors.either : '',
  })
  if (Object.values(errors).some(Boolean)) { nextTick(() => form.querySelector<HTMLElement>(errors.name || errors.phone || errors.mail ? '[aria-invalid=true]' : 'input[name=tel]')?.focus()); return }
  join({ name: name.value.trim().slice(0, 80), phone: p, mail: m.slice(0, 160) }, props.source, props.about)
  nextTick(() => emit('done'))
}
</script>
