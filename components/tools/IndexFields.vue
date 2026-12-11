<template>
  <div class="grid grid-cols-2 gap-4">
    <label class="block" :class="!lots && 'col-span-2 sm:col-span-1'">
      <span class="mb-1.5 block font-medium">Index</span>
      <select :value="m.index" class="field" @change="pick(($event.target as HTMLSelectElement).value as IndexId)">
        <option v-for="i in INDEXES" :key="i.id" :value="i.id">{{ i.name }}</option>
      </select>
    </label>
    <NumField v-model="m.lot" label="Lot size" :min="1" :max="5000" whole :class="!lots && 'col-span-2 sm:col-span-1'" />
    <NumField v-if="lots" v-model="m.lots" label="Lots" :min="1" :max="500" whole class="col-span-2 sm:col-span-1" />
  </div>
</template>

<script setup lang="ts">
import NumField from '~/components/tools/NumField.vue'
import { INDEXES, findIndex, type IndexId } from '~/lib/options'
import { useMarket } from '~/composables/useOption'

defineProps<{ lots?: boolean }>()
const emit = defineEmits<{ change: [] }>()
const { m } = useMarket()
const pick = (id: IndexId) => {
  const i = findIndex(id)
  Object.assign(m.value, { index: id, lot: i.lot, spot: i.spot })
  emit('change')
}
</script>
