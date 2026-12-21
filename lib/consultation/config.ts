// Nutritionist consultation settings.
// See docs/nutritionist-consultation-booking-flow.md for the agreed rules.

export type ConsultMode = 'off' | 'test' | 'live'

export const TIMEZONE = 'Asia/Kolkata'
export const IST_OFFSET_MIN = 330 // IST is UTC+05:30, no daylight saving

export const SLOT_MINUTES = 30
export const OPEN_HOUR = 12 // 12:00 PM IST
export const CLOSE_HOUR = 20 // 8:00 PM IST (last slot starts 7:30 PM)
export const WORKING_DAYS = [1, 2, 3, 4, 5, 6] // Monday–Saturday (0 = Sunday)
export const BOOK_AHEAD_DAYS = 30

/** Slots starting sooner than this are hidden, so the nutritionist has notice. */
export function minNoticeMinutes() {
  const value = Number(process.env.CONSULT_MIN_NOTICE_MINUTES)
  return Number.isFinite(value) && value >= 0 ? value : 120
}

/**
 * off  → nothing happens (default)
 * test → only orders whose phone is in CONSULT_TEST_PHONES
 * live → every eligible order
 */
export function consultMode(): ConsultMode {
  const value = (process.env.CONSULT_MODE || 'off').trim().toLowerCase()
  return value === 'test' || value === 'live' ? value : 'off'
}

/** 10-digit Indian mobiles allowed in test mode. */
export function testPhones(): Set<string> {
  return new Set(
    (process.env.CONSULT_TEST_PHONES || '')
      .split(',')
      .map((item) => item.replace(/\D/g, '').slice(-10))
      .filter((item) => item.length === 10)
  )
}

/** When a COD order gets its consultation invite: on delivery (default) or when placed. */
export function codTrigger(): 'placed' | 'delivered' {
  return process.env.CONSULT_COD_TRIGGER === 'placed' ? 'placed' : 'delivered'
}

export function siteUrl() {
  return (
    process.env.CONSULT_SITE_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    'https://fiberisefit.com'
  ).replace(/\/$/, '')
}

/** The WhatsApp number the nutritionist calls from, shown to customers. */
export function nutritionistNumber() {
  return process.env.CONSULT_NUTRITIONIST_NUMBER || 'our Fiberise Fit number'
}

/** Feedback request goes this long after a consultation ends. */
export function feedbackDelayMinutes() {
  const value = Number(process.env.CONSULT_FEEDBACK_DELAY_MINUTES)
  return Number.isFinite(value) && value >= 0 ? value : 60
}

/** "Book your next session" message goes this many days after a completed session (0 = at the next run). */
export function nextSessionDelayDays() {
  const value = Number(process.env.CONSULT_NEXT_SESSION_DELAY_DAYS)
  return Number.isFinite(value) && value >= 0 ? value : 25
}

/** One reminder this many days after the next-session message, if still not booked (0 = no reminder). */
export function nextSessionReminderDays() {
  const value = Number(process.env.CONSULT_NEXT_SESSION_REMINDER_DAYS)
  return Number.isFinite(value) && value >= 0 ? value : 5
}

/** Optional Google review link, offered after a 4–5 star rating. */
export function reviewUrl() {
  return process.env.CONSULT_GOOGLE_REVIEW_URL || null
}

export function tokenSecret() {
  const secret = process.env.CONSULT_TOKEN_SECRET
  if (!secret || secret.length < 16) {
    throw new Error('CONSULT_TOKEN_SECRET is missing or shorter than 16 characters')
  }
  return secret
}
