import { cleanPhone, useLead } from '~/composables/useLead'

/** Someone signed in to the free tools and strategy lessons. Remembered in this browser only. `sent` is whether Yuktrix has their details yet. */
export interface Member { name: string; mail: string; phone: string; sent: boolean }
type About = 'tools' | 'strategies'
const KEY = 'yuktrix-member'

export const useMember = () => {
  const member = useState<Member | null>('member', () => null), ready = useState('member-ready', () => false)
  const { send } = useLead()
  const keep = () => {
    try {
      if (member.value) localStorage.setItem(KEY, JSON.stringify(member.value))
      else localStorage.removeItem(KEY)
    } catch { /* Private window: signed in until the tab closes */ }
  }
  /** If the form service is down, let them in anyway and try again on the next visit. */
  const tell = async (source: string, about: About) => {
    const m = member.value
    if (!m || m.sent) return
    const ok = await send({ name: m.name, mail: m.mail, phone: m.phone, need: about === 'tools' ? 'Free trading tools' : 'Free strategy lessons', source: `Free ${about} sign-in: ${source}` })
    if (ok && member.value === m) { member.value = { ...m, sent: true }; keep() }
  }
  const load = (source: string, about: About = 'tools') => {
    if (ready.value) return
    try {
      const m = JSON.parse(localStorage.getItem(KEY) || 'null')
      if (m && typeof m.name === 'string' && (cleanPhone(String(m.phone || '')) || m.mail)) member.value = { name: m.name, mail: String(m.mail || ''), phone: String(m.phone || ''), sent: !!m.sent }
    } catch { /* Nothing saved */ }
    ready.value = true
    tell(source, about)
  }
  const join = async (m: Omit<Member, 'sent'>, source: string, about: About = 'tools') => { member.value = { ...m, sent: false }; keep(); await tell(source, about) }
  const leave = () => { member.value = null; keep() }
  return { member, ready, load, join, leave }
}
