import { adminDb } from '@/lib/firebase/admin'
import { addOrderTags } from './shopify-orders'
import { sendConsultWhatsApp, SendResult } from './whatsapp'

// "Order placed" WhatsApp messages, sent once per order:
//   prepaid → thank-you / welcome to the Fiberise family
//   COD     → please confirm (Confirm / Cancel quick replies)
// When a COD order later becomes paid (GoKwik COD→prepaid), the thank-you is
// sent and the Shopify order is tagged so the team switches Shiprocket to prepaid.

const COLLECTION = 'order_messages'
const CLAIM_MS = 2 * 60 * 1000
export const CONVERTED_TAGS = ['COD to Prepaid', 'Shiprocket: change to Prepaid']

export type OrderMessageKind = 'prepaid' | 'cod'

export interface OrderMessageResult {
  kind: OrderMessageKind
  sent: boolean
  reason?: string
  whatsapp?: SendResult
  convertedFromCod?: boolean
}

function amount(order: { total_price?: string | number }) {
  return Math.round(Number(order?.total_price) || 0).toLocaleString('en-IN')
}

function hasTag(order: { tags?: string }, tag: string) {
  return String(order?.tags || '')
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .includes(tag.toLowerCase())
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export async function sendOrderMessage(
  order: any,
  kind: OrderMessageKind,
  destination: string,
  firstName: string
): Promise<OrderMessageResult> {
  if (!adminDb) return { kind, sent: false, reason: 'database not configured' }
  // COD confirmation is now sent by AiSensy's Ecomm+ COD flow. Set
  // ORDER_WA_COD_CONFIRM=off so the website does not also send order_cod_confirm.
  if (kind === 'cod' && process.env.ORDER_WA_COD_CONFIRM === 'off') {
    return { kind, sent: false, reason: 'COD confirmation is handled by AiSensy Ecomm+ (ORDER_WA_COD_CONFIRM=off)' }
  }
  const orderId = String(order.id)
  const ref = adminDb.collection(COLLECTION).doc(orderId)
  const sentField = kind === 'prepaid' ? 'prepaidThanksSentAt' : 'codConfirmSentAt'
  const claimField = kind === 'prepaid' ? 'prepaidThanksClaimedAt' : 'codConfirmClaimedAt'
  const now = Date.now()

  // Claim the send so two webhooks arriving together (create + paid) send it once.
  const claim = await adminDb.runTransaction(async (tx) => {
    const snap = await tx.get(ref)
    const data = snap.data() || {}
    if (data[sentField]) return { ok: false as const, reason: 'already sent', data }
    if (data[claimField] && now - data[claimField] < CLAIM_MS) return { ok: false as const, reason: 'being sent', data }
    tx.set(ref, { orderId, orderName: order.name, [claimField]: now }, { merge: true })
    return { ok: true as const, data }
  })
  if (!claim.ok) return { kind, sent: false, reason: claim.reason }

  const whatsapp = await sendConsultWhatsApp({
    kind: kind === 'prepaid' ? 'order_thanks' : 'order_cod_confirm',
    destination,
    userName: firstName,
    params: [firstName, String(order.name), amount(order)],
  })

  const convertedFromCod = kind === 'prepaid' && Boolean(claim.data.codConfirmSentAt || hasTag(order, 'cod'))
  await ref.set(
    {
      [sentField]: whatsapp.ok ? Date.now() : null,
      [claimField]: null,
      [`${kind}Error`]: whatsapp.ok ? null : whatsapp.error || 'unknown error',
      ...(convertedFromCod ? { convertedToPrepaidAt: Date.now() } : {}),
    },
    { merge: true }
  )

  if (convertedFromCod && !CONVERTED_TAGS.every((tag) => hasTag(order, tag))) {
    await addOrderTags(orderId, CONVERTED_TAGS).catch((error) =>
      console.error(`[Orders] Could not tag ${order.name} as COD to Prepaid:`, error)
    )
  }

  console.log(`[Orders] ${order.name} ${kind} message:`, whatsapp)
  return { kind, sent: whatsapp.ok, whatsapp, convertedFromCod }
}
/* eslint-enable @typescript-eslint/no-explicit-any */
