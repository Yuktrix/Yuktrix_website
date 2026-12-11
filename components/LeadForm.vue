<template>
  <div ref="root" class="on-light rounded-panel border border-line bg-page p-6 text-ink sm:p-8" data-lead-form>
    <form v-if="!done" novalidate @submit.prevent="submit">
      <fieldset>
        <legend class="mb-4 text-xl font-semibold">{{ t.needTitle }}</legend>
        <div class="flex flex-wrap gap-2">
          <button v-for="n in needs" :key="n" type="button" class="chip" :aria-pressed="need === n" @click="pick(n)">{{ n }}</button>
        </div>
      </fieldset>

      <div class="open grid" :class="need ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'" :inert="!need">
        <div class="-mx-2 min-h-0 overflow-hidden px-2">
          <div class="grid gap-4 pb-1.5 pt-7">
            <FormField v-model="name" :label="t.name" name="name" autocomplete="name" :error="errors.name" @blur="checkName" />
            <div>
              <FormField v-model="phone" :label="t.phone" name="tel" type="tel" inputmode="numeric" autocomplete="tel-national" prefix="+91" :error="errors.phone" @blur="checkPhone" />
              <p class="mt-2 text-[0.9375rem] text-soft">{{ ui.form.reassure }}</p>
            </div>
            <button type="submit" class="btn-go w-full" :aria-busy="state === 'sending'">{{ state === 'sending' ? t.sending : t.send }}</button>
            <p v-if="state === 'failed'" role="alert" class="font-medium text-bad">
              {{ fill(t.errors.send, { email }) }}
              <a v-if="whatsapp(prefill)" :href="whatsapp(prefill)" class="underline" target="_blank" rel="noopener">{{ ui.form.hi }}</a>
            </p>
            <p class="text-[0.9375rem] text-soft">{{ consent[0] }}<NuxtLink to="/privacy" class="underline underline-offset-2">{{ t.privacy }}</NuxtLink>{{ consent[1] }}</p>
          </div>
        </div>
      </div>
    </form>

    <div v-else>
      <h3 ref="thanks" tabindex="-1" class="text-2xl outline-none">{{ fill(t.doneTitle, { name: firstName }) }}</h3>
      <p class="mt-2">{{ fill(t.done, { phone: cleanPhone(phone) }) }}</p>
      <div class="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
        <a v-if="whatsapp(prefill)" :href="whatsapp(prefill)" target="_blank" rel="noopener" class="btn-go">{{ ui.form.hi }}</a>
        <button type="button" class="min-h-[2.75rem] font-semibold underline underline-offset-4" @click="done = false">{{ ui.form.fix }}</button>
      </div>
      <form v-if="!extraSent" class="mt-7 border-t border-line pt-6" @submit.prevent="addExtra">
        <p class="mb-4 font-semibold">{{ ui.form.extraTitle }}</p>
        <div class="mb-4 flex flex-wrap gap-2">
          <button v-for="s in t.stages" :key="s" type="button" class="chip" :aria-pressed="stage === s" @click="stage = s">{{ s }}</button>
        </div>
        <div class="grid gap-4">
          <FormField v-model="mail" :label="t.mail" name="email" type="email" inputmode="email" autocomplete="email" />
          <FormField v-model="note" :label="t.note" name="note" multiline />
          <button type="submit" class="btn-line justify-self-start">{{ ui.form.extraSend }}</button>
        </div>
      </form>
      <p v-else role="status" class="mt-6 font-semibold text-good">{{ ui.form.extraDone }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { copy, fill } from '~/data/copy'
import { ui } from '~/data/copy-ui'
import { cleanPhone, useAudience, useLead, useWhatsapp } from '~/composables/useLead'

const props = defineProps<{ source: string; preset?: string }>()
const t = copy.form
const consent = t.consent.split('{link}')
const email = useRuntimeConfig().public.contactEmail
const whatsapp = useWhatsapp()
const audience = useAudience()
const { state, send } = useLead()

const needs = computed(() => (props.preset ? [props.preset, ...t.needs.slice(-1)]
  : audience.value === 'business' ? [...t.needs.slice(2, -1), ...t.needs.slice(0, 2), ...t.needs.slice(-1)] : t.needs))
const need = ref(props.preset ?? '')
const stage = ref(''), name = ref(''), phone = ref(''), mail = ref(''), note = ref('')
const errors = reactive({ name: '', phone: '' })
const tried = ref(false), done = ref(false), extraSent = ref(false)
const thanks = ref<HTMLElement>(), root = ref<HTMLElement>()

const firstName = computed(() => name.value.trim().split(/\s+/)[0] || '')
const prefill = computed(() => `Hi, this is ${name.value.trim()}. I asked about: ${need.value}.`)

const pick = (n: string) => {
  const first = !need.value
  need.value = n
  if (first) setTimeout(() => root.value?.querySelector<HTMLElement>('input[name="name"]')?.focus({ preventScroll: true }), 380)
}
const checkName = () => { errors.name = name.value.trim() || !tried.value ? '' : t.errors.name }
const checkPhone = () => { errors.phone = cleanPhone(phone.value) || (!tried.value && !phone.value) ? '' : t.errors.phone }
watch(name, () => { if (errors.name) checkName() })
watch(phone, () => { if (errors.phone) checkPhone() })

const lead = () => ({
  name: name.value.trim(), phone: cleanPhone(phone.value), mail: mail.value.trim(),
  need: need.value, stage: stage.value, note: note.value.trim(), source: props.source,
})
const submit = async () => {
  tried.value = true
  checkName(); checkPhone()
  if (errors.name || errors.phone) {
    await nextTick()
    root.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    return
  }
  if (!(await send(lead()))) return
  done.value = true
  await nextTick()
  thanks.value?.focus({ preventScroll: true })
}
const addExtra = async () => { if (await send({ ...lead(), source: `${props.source}, more details` })) extraSent.value = true }
</script>

<style scoped>
.open { transition: grid-template-rows 0.36s cubic-bezier(.2,.8,.2,1); }
</style>
