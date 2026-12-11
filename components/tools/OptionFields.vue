<template>
  <div class="grid gap-4">
    <IndexFields lots @change="restart" />
    <NumField v-model="m.spot" :label="`${index.name} is at`" :min="1" :max="500000" />
    <div class="grid grid-cols-2 gap-4">
      <div>
        <span class="mb-1.5 block font-medium">{{ side === 'buy' ? 'You’re buying a' : 'You’re selling a' }}</span>
        <div class="seg flex">
          <button v-for="k in (['CE', 'PE'] as const)" :key="k" type="button" class="flex-1" :aria-pressed="c.kind === k" @click="swap(k)">{{ k === 'CE' ? 'Call' : 'Put' }}</button>
        </div>
      </div>
      <NumField v-model="c.strike" label="Strike" :min="1" :max="500000" />
    </div>
    <div class="grid grid-cols-2 gap-4">
      <NumField v-model="c.premium" label="Premium" rupee :min="0.05" :max="50000" />
      <label class="block">
        <span class="mb-1.5 block font-medium">Expires</span>
        <select v-model.number="m.days" class="field">
          <option v-for="d in 23" :key="d" :value="d - 1">{{ d === 1 ? 'Today' : d === 2 ? 'Next trading day' : `In ${d - 1} trading days` }}</option>
        </select>
      </label>
    </div>
    <RangeField v-model="m.clock" label="Time now" :min="OPEN" :max="CLOSE - 10" :step="5" :shown="clockText(m.clock)" />
  </div>
</template>

<script setup lang="ts">
import IndexFields from '~/components/tools/IndexFields.vue'
import NumField from '~/components/tools/NumField.vue'
import { CLOSE, OPEN, price, type Kind, type Side } from '~/lib/options'
import { clockText, useContract } from '~/composables/useOption'

const props = defineProps<{ side: Side }>()
const { m, c, iv, index, minutes, restart } = useContract(props.side)
// Switching between call and put mirrors the strike, so the example still makes sense.
const swap = (k: Kind) => {
  if (c.value.kind === k) return
  const vol = iv.value ?? 0.14, strike = props.side === 'sell' ? Math.round((2 * m.value.spot - c.value.strike) / index.value.step) * index.value.step : c.value.strike
  c.value = { kind: k, strike, premium: Math.max(0.5, Math.round(price(k, m.value.spot, strike, minutes.value, vol) * 2) / 2) }
}
</script>
