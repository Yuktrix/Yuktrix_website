<template>
  <label class="block">
    <span class="mb-1.5 block font-semibold">{{ label }}</span>
    <textarea v-if="multiline" v-model="model" rows="2" :name="name" class="field py-3" />
    <span v-else class="relative block">
      <span v-if="prefix" class="absolute inset-y-0 left-0 grid w-16 place-items-center border-r border-edge font-semibold text-soft" aria-hidden="true">{{ prefix }}</span>
      <input v-model="model" :type="type" :name="name" :inputmode="inputmode" :autocomplete="autocomplete" class="field" :class="[prefix && 'pl-20', error && '!border-bad']" :aria-invalid="!!error" :aria-describedby="error ? id : undefined" @blur="$emit('blur')">
    </span>
    <span v-if="error" :id="id" class="mt-1.5 block font-medium text-bad">{{ error }}</span>
  </label>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ label: string; name: string; type?: string; inputmode?: 'tel' | 'email' | 'text' | 'numeric'; autocomplete?: string; error?: string; multiline?: boolean; prefix?: string }>(), {
  type: 'text', inputmode: 'text', autocomplete: 'off', error: '', multiline: false, prefix: '',
})
defineEmits<{ blur: [] }>()
const model = defineModel<string>({ required: true })
const id = useId()
</script>
