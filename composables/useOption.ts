import { CLOSE, DAY, findIndex, impliedVol, price, type IndexId, type Kind, type Side } from '~/lib/options'

/** What the visitor typed, shared between tools so nobody enters the same number twice. */
export const useMarket = () => {
  const m = useState('market', () => ({ index: 'nifty' as IndexId, lot: 65, lots: 1, spot: 25000, days: 0, clock: 10 * 60 }))
  const minutes = computed(() => m.value.days * DAY + CLOSE - m.value.clock)
  return { m, minutes, index: computed(() => findIndex(m.value.index)), qty: computed(() => m.value.lot * m.value.lots) }
}

/** One option: bought at the money, or sold a little away from it. */
export const useContract = (side: Side) => {
  const { m, minutes, index, qty } = useMarket()
  const example = () => {
    const strike = Math.round((m.value.spot * (side === 'buy' ? 1 : 1.008)) / index.value.step) * index.value.step
    return { kind: 'CE' as Kind, strike, premium: Math.round(price('CE', m.value.spot, strike, minutes.value, 0.14) * 2) / 2 }
  }
  const c = useState(`contract-${side}`, example)
  const iv = computed(() => impliedVol(c.value.kind, c.value.premium, m.value.spot, c.value.strike, minutes.value))
  const position = computed(() => ({ ...c.value, spot: m.value.spot, minutes: minutes.value, qty: qty.value, exchange: index.value.exchange }))
  const restart = () => { c.value = example() }
  return { m, c, iv, position, restart, index, minutes }
}

export const rupees = (n: number, signed = false) => {
  const r = Math.round(n) || 0
  return `${r < 0 ? '−\u2060' : signed && r > 0 ? '+\u2060' : ''}₹${Math.abs(r).toLocaleString('en-IN')}`
}
export const points = (n: number) => n.toLocaleString('en-IN', { maximumFractionDigits: Math.abs(n) < 10 ? 1 : 0 })
export const clockText = (min: number) => `${((Math.floor(min / 60) + 11) % 12) + 1}:${String(min % 60).padStart(2, '0')} ${min < 720 ? 'am' : 'pm'}`
export const spell = (min: number) => (min < 60 ? `${min} minutes` : min === 60 ? '1 hour' : `${Number((min / 60).toFixed(1))} hours`)
