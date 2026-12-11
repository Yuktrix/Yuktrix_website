<template>
  <label class="block">
    <span class="mb-1.5 block font-medium">{{ label }}</span>
    <span class="relative block">
      <span v-if="rupee" class="absolute inset-y-0 left-0 grid w-10 place-items-center font-semibold text-soft" aria-hidden="true">₹</span>
      <input :value="text" inputmode="decimal" autocomplete="off" class="field tabular-nums" :class="[rupee && '!pl-9', unit && '!pr-16', error && '!border-bad']" :aria-invalid="!!error" :aria-describedby="error ? id : undefined" @focus="enter" @input="read" @blur="leave">
      <span v-if="unit" class="absolute inset-y-0 right-4 grid place-items-center text-soft" aria-hidden="true">{{ unit }}</span>
    </span>
    <span v-if="error" :id="id" class="mt-1 block text-[0.9375rem] font-medium text-bad">{{ error }}</span>
  </label>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{ label: string; rupee?: boolean; unit?: string; min?: number; max?: number; whole?: boolean }>(), { unit: '', min: 0, max: 100000000 })
const model = defineModel<number>({ required: true })
const id = useId()
const plain = (n: number) => String(Number(n.toFixed(2)))
const tidy = (n: number) => n.toLocaleString('en-IN', { maximumFractionDigits: 2 })
const text = ref(tidy(model.value)), error = ref(''), editing = ref(false)
watch(model, (n) => { if (!editing.value) { text.value = tidy(n); error.value = '' } })
// Drop the commas and select it all, so typing replaces the old number.
const enter = (e: FocusEvent) => {
  const box = e.target as HTMLInputElement
  editing.value = true
  if (!error.value) box.value = text.value = plain(model.value)
  box.select()
}
const read = (e: Event) => {
  text.value = (e.target as HTMLInputElement).value
  const n = Number(text.value.replace(/[,\s₹%]/g, ''))
  const ok = text.value.trim() !== '' && Number.isFinite(n) && n >= props.min && n <= props.max && (!props.whole || Number.isInteger(n))
  error.value = ok ? '' : props.whole && Number.isFinite(n) && !Number.isInteger(n) ? 'Use a whole number.' : `Enter a number from ${tidy(props.min)} to ${tidy(props.max)}.`
  if (ok) model.value = n
}
const leave = () => { editing.value = false; if (!error.value) text.value = tidy(model.value) }
</script>
