import { useAnalytics } from '~/composables/useAnalytics'

export interface Lead {
  name?: string
  phone?: string
  mail?: string
  need: string
  stage?: string
  note?: string
  /** Where on the site it came from */
  source: string
}

/** Indian mobile numbers, however people type them. Returns "" if it isn't one. */
export const cleanPhone = (raw: string) => {
  const digits = raw.replace(/\D/g, '').replace(/^0+/, '').replace(/^91(?=\d{10}$)/, '')
  return /^[6-9]\d{9}$/.test(digits) ? `+91 ${digits.slice(0, 5)} ${digits.slice(5)}` : ''
}

export const useAudience = () => useState<'trader' | 'business'>('audience', () => 'trader')

/** The two hero sliders, shared with the calculator below them */
export const useRisk = () => useState('risk', () => 2)
export const useWeeklyHours = () => useState('weekly-hours', () => 16)

/** The sample business shown in the owner's assistant demo */
export const useBusiness = () => useState('business', () => 'distributors-wholesalers')

/** Link that opens WhatsApp, or "" until a number is set. */
export const useWhatsapp = () => {
  const number = String(useRuntimeConfig().public.whatsappNumber || '')
  return (text = 'Hi, I was looking at yuktrix.in and have a question.') =>
    number ? `https://wa.me/${number}?text=${encodeURIComponent(text)}` : ''
}

export const useLead = () => {
  const audience = useAudience()
  const { trackLead, track } = useAnalytics()
  const state = ref<'idle' | 'sending' | 'sent' | 'failed'>('idle')

  const send = async (lead: Lead) => {
    if (state.value === 'sending') return false
    state.value = 'sending'
    try {
      const response = await fetch('/.netlify/functions/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        // Field names match the columns of the existing Google Sheet
        body: new URLSearchParams({
          name: lead.name || 'Not given',
          email: lead.mail || 'Not provided',
          phone: lead.phone || 'Not given',
          represent: audience.value === 'business' ? 'Business' : 'Trader',
          approach: lead.stage || 'Not given',
          objective: lead.note || 'Not provided',
          lookingFor: lead.need,
          build: lead.source,
          pageUrl: location.origin + location.pathname,
        }).toString(),
      })
      const answer = await response.json().catch(() => null)
      if (!response.ok || !answer?.ok) throw new Error(`Form service answered ${response.status}`)
      state.value = 'sent'
      trackLead({ event_label: lead.need, source: lead.source })
      return true
    } catch (error) {
      state.value = 'failed'
      track('form_error', { event_category: 'form', error_message: String((error as Error)?.message || error) })
      return false
    }
  }
  return { state, send }
}
