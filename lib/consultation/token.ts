import { createHmac, timingSafeEqual } from 'node:crypto'
import { tokenSecret } from './config'

// Booking link token: "<orderId>.<signature>".
// The signature is an HMAC of the order ID, so the same link can be rebuilt
// for reminders without storing it, and nobody can guess another order's link.

function sign(orderId: string) {
  return createHmac('sha256', tokenSecret()).update(`consult:${orderId}`).digest('base64url').slice(0, 32)
}

export function makeToken(orderId: string) {
  return `${orderId}.${sign(orderId)}`
}

/** Returns the order ID, or null when the token is not valid. */
export function readToken(token: string | null | undefined): string | null {
  const match = /^(\d{1,20})\.([A-Za-z0-9_-]{32})$/.exec(String(token || '').trim())
  if (!match) return null
  const [, orderId, signature] = match
  const expected = Buffer.from(sign(orderId))
  const given = Buffer.from(signature)
  return expected.length === given.length && timingSafeEqual(expected, given) ? orderId : null
}
