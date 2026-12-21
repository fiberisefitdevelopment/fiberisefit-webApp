// WhatsApp messages for consultations, sent through AiSensy API campaigns.
// Each campaign must exist in AiSensy with an approved template.

export type ConsultMessage =
  | 'invite'
  | 'booked'
  | 'rescheduled'
  | 'reminder'
  | 'feedback'
  | 'order_thanks'
  | 'order_cod_confirm'
  | 'diet_plan'
  | 'next_session'

const CAMPAIGNS: Record<ConsultMessage, string> = {
  invite: process.env.CONSULT_WA_INVITE_CAMPAIGN || 'consult_book_invite',
  booked: process.env.CONSULT_WA_BOOKED_CAMPAIGN || 'consult_booked',
  // Optional: without its own campaign, a reschedule sends the "booked" message.
  rescheduled: process.env.CONSULT_WA_RESCHEDULED_CAMPAIGN || process.env.CONSULT_WA_BOOKED_CAMPAIGN || 'consult_booked',
  reminder: process.env.CONSULT_WA_REMINDER_CAMPAIGN || 'consult_reminder',
  feedback: process.env.CONSULT_WA_FEEDBACK_CAMPAIGN || 'consult_feedback',
  order_thanks: process.env.CONSULT_WA_ORDER_THANKS_CAMPAIGN || 'order_thanks_prepaid',
  order_cod_confirm: process.env.CONSULT_WA_COD_CONFIRM_CAMPAIGN || 'order_cod_confirm',
  diet_plan: process.env.CONSULT_WA_PLAN_CAMPAIGN || 'consultation_diet_plan',
  next_session: process.env.CONSULT_WA_NEXT_SESSION_CAMPAIGN || 'consultation_next_session',
}

export interface SendResult {
  ok: boolean
  dryRun?: boolean
  error?: string
}

/**
 * Sends a template. If AiSensy says the parameter count does not match and a
 * button value was sent, it retries once without it: that template's button
 * is static (or missing), so it takes only the body values.
 */
export async function sendConsultWhatsApp(input: Parameters<typeof sendOnce>[0]): Promise<SendResult> {
  const result = await sendOnce(input)
  if (!result.ok && input.urlButtonParam && /does not match/i.test(result.error || '')) {
    console.warn(`[Consultation] Campaign for "${input.kind}" has no dynamic button; sending without it.`)
    return sendOnce({ ...input, urlButtonParam: undefined })
  }
  return result
}

async function sendOnce(input: {
  kind: ConsultMessage
  destination: string // "91XXXXXXXXXX"
  userName: string
  params: string[]
  urlButtonParam?: string // text that replaces {{1}} in the template's URL button
}): Promise<SendResult> {
  const campaignName = CAMPAIGNS[input.kind]

  if (process.env.CONSULT_WHATSAPP_DRY_RUN === '1') {
    console.log(`[Consultation] WhatsApp DRY RUN "${campaignName}" → ${input.destination}`, {
      params: input.params,
      urlButtonParam: input.urlButtonParam,
    })
    return { ok: true, dryRun: true }
  }

  const apiKey = process.env.AISENSY_API_KEY
  if (!apiKey) return { ok: false, error: 'AISENSY_API_KEY is not set' }

  try {
    const response = await fetch(process.env.AISENSY_API_URL || 'https://backend.aisensy.com/campaign/t1/api/v2', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        apiKey,
        campaignName,
        destination: input.destination,
        userName: input.userName || 'Customer',
        // AiSensy counts a dynamic URL button's value as the last template param,
        // so it goes both here and in `buttons`.
        templateParams: input.urlButtonParam ? [...input.params, input.urlButtonParam] : input.params,
        source: 'consultation-booking',
        media: {},
        buttons: input.urlButtonParam
          ? [
              {
                type: 'button',
                sub_type: 'url',
                index: 0,
                parameters: [{ type: 'text', text: input.urlButtonParam }],
              },
            ]
          : [],
        carouselCards: [],
        location: {},
        attributes: {},
      }),
    })
    const body = await response.json().catch(() => ({}))
    if (!response.ok || body.success === false || body.success === 'false') {
      console.error(`[Consultation] AiSensy "${campaignName}" failed:`, body)
      return { ok: false, error: body.message || body.errorMessage || `AiSensy error ${response.status}` }
    }
    return { ok: true }
  } catch (error) {
    console.error(`[Consultation] AiSensy "${campaignName}" request error:`, error)
    return { ok: false, error: error instanceof Error ? error.message : 'AiSensy request failed' }
  }
}
