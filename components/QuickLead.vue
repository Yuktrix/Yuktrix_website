<template>
  <div>
    <p v-if="state === 'sent'" role="status" class="text-lg font-semibold">{{ fill(form.done, { phone: cleanPhone(phone) }) }}</p>
    <form v-else novalidate @submit.prevent="submit">
      <p class="text-lg font-semibold">{{ title }}</p>
      <p class="mb-4 mt-1 text-soft">{{ body }}</p>
      <div class="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div class="flex-1">
          <label class="sr-only" :for="id">{{ form.phone }}</label>
          <input :id="id" v-model="phone" class="field" :class="error && 'border-bad'" type="tel" inputmode="tel" name="tel" autocomplete="tel-national" :placeholder="form.phone" :aria-invalid="!!error">
        </div>
        <button type="submit" class="btn-go shrink-0" :disabled="state === 'sending'">{{ state === 'sending' ? form.sending : button }}</button>
      </div>
      <p class="mt-2 text-[0.9375rem] text-soft">{{ ui.form.reassure }}</p>
      <p v-if="error || state === 'failed'" role="alert" class="mt-2 text-sm font-medium text-bad">{{ error || fill(form.errors.send, { email }) }}</p>
    </form>
  </div>
</template>

<script setup lang="ts">
import { copy, fill } from '~/data/copy'
import { ui } from '~/data/copy-ui'
import { useMember } from '~/composables/useMember'
import { cleanPhone, useLead } from '~/composables/useLead'

const props = defineProps<{ title: string; body: string; button: string; need: string; note?: string; source: string }>()
const form = copy.form
const id = useId()
const email = useRuntimeConfig().public.contactEmail
const { state, send } = useLead()
const phone = ref('')
const error = ref('')
const { member } = useMember()
watch(member, (m) => { if (m?.phone && !phone.value) phone.value = m.phone }, { immediate: true })
const submit = () => {
  error.value = cleanPhone(phone.value) ? '' : form.errors.phone
  if (!error.value) send({ name: member.value?.name, mail: member.value?.mail, phone: cleanPhone(phone.value), need: props.need, note: props.note, source: props.source })
}
</script>
