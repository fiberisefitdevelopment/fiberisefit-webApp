import { randomUUID } from 'node:crypto'
import { adminDb } from '@/lib/firebase/admin'
import { indianMobile } from '@/lib/whatsapp-otp'
import { codTrigger, consultMode, feedbackDelayMinutes, nextSessionDelayDays, nextSessionReminderDays, nutritionistNumber, reviewUrl, siteUrl, testPhones } from './config'
import { PACKS, PackKey, consultationEligibility } from './eligibility'
import { CalendarError, EventInput, createEvent, deleteEvent, updateEvent } from './google-calendar'
import { Availability, bookableDates, formatDate, formatTime, freeSlots, getAvailability, istDate } from './slots'
import { makeToken, readToken } from './token'
import { sendConsultWhatsApp } from './whatsapp'
import { PlanData, cleanPlanData, planHasContent, planToText } from './plan-sections'
import { OrderMessageResult, sendOrderMessage } from './order-messages'

// Firestore:
//   consultations/{shopifyOrderId}         one per eligible order, bookings kept in an array
//   consultation_slot_locks/{startMillis}  one per taken slot (single nutritionist)

const CONSULTATIONS = 'consultations'
const LOCKS = 'consultation_slot_locks'
const FEEDBACK = 'consultation_feedback'
const HOUR_MS = 60 * 60 * 1000

export type Language = 'hindi' | 'english'

export interface Intake {
  goal: string
  age: number
  heightCm: number
  weightKg: number
  diet: string
  conditions: string
}

export interface Booking {
  id: string
  sessionNumber: number
  start: number
  end: number
  status: 'scheduled' | 'cancelled' | 'completed' | 'no_show'
  calendarEventId: string | null
  callPhone: string // "91XXXXXXXXXX"
  language: Language
  rescheduleCount: number
  reminder24hSent: boolean
  reminder1hSent: boolean
  feedbackSentAt?: number | null
  feedback?: Feedback | null
  nutritionistNotes?: string // private to the nutritionist (written in the CRM)
  dietPlan?: string // draft plan for the customer (written in the CRM)
  sharedPlan?: string | null // the plan the customer sees, copied from dietPlan when sent
  planData?: PlanData | null // structured draft (CRM form: breakfast, lunch, …)
  sharedPlanData?: PlanData | null // structured plan the customer sees
  planSentAt?: number | null
  createdAt: number
  updatedAt: number
}

export interface Feedback {
  rating: number // 1–5
  helpful: string
  comments: string
  submittedAt: number
}

export interface Consultation {
  orderId: string
  orderName: string
  customerName: string
  phone: string // "91XXXXXXXXXX"
  email: string | null
  pack: PackKey
  sessionsAllowed: number
  status: 'not_booked' | 'booked' | 'completed' | 'void'
  paymentType: 'prepaid' | 'cod'
  mode: 'test' | 'live'
  inviteSentAt: number | null
  inviteError: string | null
  intake: Intake | null
  bookings: Booking[]
  /** When the next feedback WhatsApp is due (end of the latest session + delay). */
  feedbackDueAt?: number | null
  // Next-session follow-up (multi-session packs). The CRM sets followUpFrom when
  // a session is marked completed and sessions are left; the reminder job then
  // sets nextSessionDueAt and sends the "book your next session" messages.
  followUpFrom?: number | null
  nextSessionDueAt?: number | null
  nextSessionSentAt?: number | null
  nextSessionReminderSentAt?: number | null
  createdAt: number
  updatedAt: number
}

export class ConsultError extends Error {
  status: number
  constructor(message: string, status = 400) {
    super(message)
    this.name = 'ConsultError'
    this.status = status
  }
}

function db() {
  if (!adminDb) throw new ConsultError('Database is not configured', 503)
  return adminDb
}

function sessionsUsed(c: Consultation) {
  return c.bookings.filter((b) => b.status !== 'cancelled').length
}

function upcoming(c: Consultation, now = Date.now()) {
  return c.bookings.find((b) => b.status === 'scheduled' && b.end > now) || null
}

function statusFor(c: Consultation, now = Date.now()): Consultation['status'] {
  if (c.status === 'void') return 'void'
  if (upcoming(c, now)) return 'booked'
  return sessionsUsed(c) >= c.sessionsAllowed ? 'completed' : 'not_booked'
}

export function bookingLink(orderId: string) {
  return `${siteUrl()}/consultation/book?t=${makeToken(orderId)}`
}

function firstName(name: string) {
  return (name || '').trim().split(/\s+/)[0] || 'there'
}

// ─── Shopify orders ──────────────────────────────────────────────────────────

/* eslint-disable @typescript-eslint/no-explicit-any */
function findMobile(order: any) {
  const candidates = [
    order?.phone,
    order?.shipping_address?.phone,
    order?.billing_address?.phone,
    order?.customer?.phone,
    order?.customer?.default_address?.phone,
  ]
  for (const value of candidates) {
    const mobile = value ? indianMobile(String(value)) : null
    if (mobile) return mobile
  }
  return null
}

function customerName(order: any) {
  const parts = [
    order?.shipping_address?.first_name || order?.customer?.first_name || order?.billing_address?.first_name,
    order?.shipping_address?.last_name || order?.customer?.last_name || order?.billing_address?.last_name,
  ].filter(Boolean)
  return parts.join(' ').trim() || 'Customer'
}

function isCod(order: any) {
  const gateways: string[] = [...(order?.payment_gateway_names || []), order?.gateway].filter(Boolean)
  if (gateways.some((name) => /\bcod\b|cash on delivery/i.test(String(name)))) return true
  // GoKwik COD orders have no gateway, only the tag "COD" (manual orders use "cod").
  const tags = String(order?.tags || '').split(',').map((tag) => tag.trim().toLowerCase())
  return tags.includes('cod')
}

/** Delivered to the customer (Shiprocket → Shopify fulfillment status), and not an RTO. */
function isDelivered(order: any) {
  const delivered = (order?.fulfillments || []).some((f: any) => f?.shipment_status === 'delivered')
  const rto = /\brto\b/i.test(String(order?.tags || ''))
  return delivered && !rto
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export interface ProcessResult {
  action: 'created' | 'exists' | 'voided' | 'skipped'
  reason?: string
  orderId: string
  orderName?: string
  bookingLink?: string
  sessions?: number
  pack?: PackKey
  whatsapp?: { ok: boolean; dryRun?: boolean; error?: string }
  orderMessage?: OrderMessageResult | null
}

/** Called for every Shopify order event (webhook or manual trigger). Safe to call twice. */
export async function processShopifyOrder(
  order: any,
  topic = '',
  options: { resendInvite?: boolean } = {}
): Promise<ProcessResult> {
  const orderId = String(order?.id || '')
  const orderName = String(order?.name || orderId)
  const base = { orderId, orderName }
  const mode = consultMode()

  if (!orderId) return { ...base, action: 'skipped', reason: 'no order id' }
  if (mode === 'off') return { ...base, action: 'skipped', reason: 'CONSULT_MODE is off' }

  if (topic === 'orders/cancelled' || order?.cancelled_at) {
    const voided = await voidConsultation(orderId)
    return { ...base, action: voided ? 'voided' : 'skipped', reason: voided ? undefined : 'cancelled, nothing to void' }
  }

  const mobile = findMobile(order)
  if (!mobile) {
    console.warn(`[Orders] Order ${orderName} has no valid Indian mobile number.`)
    return { ...base, action: 'skipped', reason: 'no valid Indian mobile on order' }
  }

  if (mode === 'test' && !testPhones().has(mobile.digits)) {
    return { ...base, action: 'skipped', reason: 'test mode: phone is not in CONSULT_TEST_PHONES' }
  }
  if (mode === 'live' && order?.test) {
    return { ...base, action: 'skipped', reason: 'Shopify test order (live mode)' }
  }

  const financial = String(order?.financial_status || '')
  const paid = financial === 'paid'
  // Partially paid = GoKwik partial COD: the rest is collected in cash.
  const cod = !paid && (isCod(order) || financial === 'partially_paid')

  // 1. "Order placed" message: thank-you for prepaid, confirmation for COD.
  const orderMessage = paid
    ? await sendOrderMessage(order, 'prepaid', mobile.destination, firstName(customerName(order)))
    : cod
      ? await sendOrderMessage(order, 'cod', mobile.destination, firstName(customerName(order)))
      : null

  // 2. Consultation invite: packs only. Prepaid right away; COD on delivery.
  const eligibility = consultationEligibility(order?.line_items || [])
  if (!eligibility) return { ...base, action: 'skipped', reason: 'no eligible pack in order', orderMessage }
  if (!paid && !cod) {
    return { ...base, action: 'skipped', reason: `waiting for payment (financial_status=${financial})`, orderMessage }
  }
  if (cod && codTrigger() === 'delivered' && !isDelivered(order)) {
    return { ...base, action: 'skipped', reason: 'COD: consultation invite is sent after delivery', orderMessage }
  }
  // Let the thank-you arrive before the invite.
  if (orderMessage?.sent) await wait(3000)

  const ref = db().collection(CONSULTATIONS).doc(orderId)
  const now = Date.now()
  const created = await db().runTransaction(async (tx) => {
    const snap = await tx.get(ref)
    if (snap.exists) return false
    const record: Consultation = {
      orderId,
      orderName,
      customerName: customerName(order),
      phone: mobile.destination,
      email: order?.email || order?.customer?.email || null,
      pack: eligibility.pack,
      sessionsAllowed: eligibility.sessions,
      status: 'not_booked',
      paymentType: cod ? 'cod' : 'prepaid',
      mode,
      inviteSentAt: null,
      inviteError: null,
      intake: null,
      bookings: [],
      createdAt: now,
      updatedAt: now,
    }
    tx.set(ref, record)
    return true
  })

  const current = (await ref.get()).data() as Consultation
  const result: ProcessResult = {
    ...base,
    action: created ? 'created' : 'exists',
    bookingLink: bookingLink(orderId),
    sessions: current.sessionsAllowed,
    pack: current.pack,
    orderMessage,
  }

  if ((!current.inviteSentAt || options.resendInvite) && current.status !== 'void') {
    const sent = await sendConsultWhatsApp({
      kind: 'invite',
      destination: current.phone,
      userName: current.customerName,
      params: [firstName(current.customerName), PACKS[current.pack].label, String(current.sessionsAllowed)],
      urlButtonParam: makeToken(orderId),
    })
    await ref.update({
      inviteSentAt: sent.ok ? Date.now() : null,
      inviteError: sent.ok ? null : sent.error || 'unknown error',
      updatedAt: Date.now(),
    })
    result.whatsapp = sent
  }

  console.log(`[Consultation] Order ${orderName}: ${result.action}`, result.whatsapp || '')
  return result
}
/* eslint-enable @typescript-eslint/no-explicit-any */

async function voidConsultation(orderId: string) {
  const ref = db().collection(CONSULTATIONS).doc(orderId)
  const removed = await db().runTransaction(async (tx) => {
    const snap = await tx.get(ref)
    if (!snap.exists) return null
    const c = snap.data() as Consultation
    if (c.status === 'void') return []
    const now = Date.now()
    const cancelled = c.bookings.filter((b) => b.status === 'scheduled' && b.end > now)
    for (const b of cancelled) tx.delete(db().collection(LOCKS).doc(String(b.start)))
    tx.update(ref, {
      status: 'void',
      feedbackDueAt: null,
      bookings: c.bookings.map((b) => (cancelled.includes(b) ? { ...b, status: 'cancelled', updatedAt: now } : b)),
      updatedAt: now,
    })
    return cancelled
  })
  if (removed === null) return false
  for (const b of removed) {
    if (b.calendarEventId) await deleteEvent(b.calendarEventId).catch((e) => console.error('[Consultation] delete event:', e))
  }
  return true
}

// ─── Customer booking page ───────────────────────────────────────────────────

async function loadByToken(token: string) {
  const orderId = readToken(token)
  if (!orderId) throw new ConsultError('This booking link is not valid.', 404)
  const ref = db().collection(CONSULTATIONS).doc(orderId)
  const snap = await ref.get()
  if (!snap.exists) throw new ConsultError('This booking link is not valid.', 404)
  const c = snap.data() as Consultation
  if (c.status === 'void') throw new ConsultError('This order was cancelled, so the consultation is no longer available.', 410)
  return { ref, c, orderId }
}

function maskPhone(destination: string) {
  const digits = destination.slice(-10)
  return `+91 ••••••${digits.slice(-4)}`
}

export interface SessionView {
  firstName: string
  packLabel: string
  sessionsAllowed: number
  sessionsUsed: number
  sessionsLeft: number
  phoneMasked: string
  intake: Intake | null
  language: Language | null
  upcoming: { start: number; end: number; dateLabel: string; timeLabel: string; sessionNumber: number } | null
  dates: { date: string; label: string }[]
  nutritionistNumber: string
}

function view(c: Consultation, availability?: Availability): SessionView {
  const next = upcoming(c)
  const used = sessionsUsed(c)
  const lastBooking = c.bookings[c.bookings.length - 1]
  return {
    firstName: firstName(c.customerName),
    packLabel: PACKS[c.pack].label,
    sessionsAllowed: c.sessionsAllowed,
    sessionsUsed: used,
    sessionsLeft: Math.max(0, c.sessionsAllowed - used),
    phoneMasked: maskPhone(c.phone),
    intake: c.intake,
    language: lastBooking?.language || null,
    upcoming: next
      ? {
          start: next.start,
          end: next.end,
          dateLabel: formatDate(next.start),
          timeLabel: formatTime(next.start),
          sessionNumber: next.sessionNumber,
        }
      : null,
    dates: bookableDates(Date.now(), availability).map((date) => ({
      date,
      label: formatDate(new Date(`${date}T12:00:00+05:30`).getTime()),
    })),
    nutritionistNumber: nutritionistNumber(),
  }
}

export async function getSession(token: string) {
  const { c } = await loadByToken(token)
  return view(c, await getAvailability())
}

export async function getSlots(token: string, date: string) {
  await loadByToken(token)
  const slots = await freeSlots(date)
  return slots.map((slot) => ({ start: slot.start, label: formatTime(slot.start) }))
}

function eventInput(c: Consultation, b: Booking): EventInput {
  const intake = c.intake
  const test = c.mode === 'test' ? '[TEST] ' : ''
  const lines = [
    `Order ${c.orderName} · ${PACKS[c.pack].label}`,
    `Session ${b.sessionNumber} of ${c.sessionsAllowed} · ${b.language === 'hindi' ? 'Hindi' : 'English'}`,
    '',
    `WhatsApp video call: +${b.callPhone}`,
    `https://wa.me/${b.callPhone}`,
  ]
  if (intake) {
    lines.push(
      '',
      `Goal: ${intake.goal}`,
      `Age ${intake.age} · ${intake.heightCm} cm · ${intake.weightKg} kg · ${intake.diet}`,
      `Health conditions: ${intake.conditions || 'none mentioned'}`
    )
  }
  return {
    summary: `${test}Consult – ${c.customerName} · ${PACKS[c.pack].label.split(' ')[1]} · ${b.sessionNumber}/${c.sessionsAllowed} · ${b.language === 'hindi' ? 'Hindi' : 'English'}`,
    description: lines.join('\n'),
    start: b.start,
    end: b.end,
    orderId: c.orderId,
    bookingId: b.id,
  }
}

export interface BookInput {
  start: number
  language?: Language
  callPhone?: string
  intake?: Partial<Intake>
}

function cleanIntake(input: Partial<Intake> | undefined): Intake | null {
  if (!input) return null
  const age = Number(input.age)
  const heightCm = Number(input.heightCm)
  const weightKg = Number(input.weightKg)
  const goal = String(input.goal || '').trim().slice(0, 80)
  const diet = String(input.diet || '').trim().slice(0, 40)
  if (!goal || !diet) return null
  if (!(age >= 12 && age <= 100) || !(heightCm >= 90 && heightCm <= 230) || !(weightKg >= 25 && weightKg <= 250)) {
    return null
  }
  return {
    goal,
    age: Math.round(age),
    heightCm: Math.round(heightCm),
    weightKg: Math.round(weightKg * 10) / 10,
    diet,
    conditions: String(input.conditions || '').trim().slice(0, 300),
  }
}

/** Books a new session, or moves the upcoming one when there is one (reschedule). */
export async function bookSlot(token: string, input: BookInput, options: { admin?: boolean } = {}) {
  const { ref, c: before, orderId } = await loadByToken(token)
  const start = Number(input.start)
  if (!Number.isFinite(start)) throw new ConsultError('Pick a time slot.')

  const existingBefore = upcoming(before)
  let intake: Intake | null = before.intake
  let language: Language = existingBefore?.language || 'english'
  let callPhone = existingBefore?.callPhone || before.phone

  if (!existingBefore) {
    const cleaned = cleanIntake(input.intake)
    // The CRM can book for a customer without the health form; they fill it in later.
    if (!cleaned && !options.admin) throw new ConsultError('Please fill in your goal, age, height, weight and diet.')
    if (cleaned) intake = cleaned
    if (input.language !== 'hindi' && input.language !== 'english') throw new ConsultError('Choose Hindi or English.')
    language = input.language
    if (input.callPhone) {
      const mobile = indianMobile(input.callPhone)
      if (!mobile) throw new ConsultError('Enter a valid 10-digit WhatsApp number for the call.')
      callPhone = mobile.destination
    }
    if (sessionsUsed(before) >= before.sessionsAllowed) {
      throw new ConsultError('You have used all the consultations included with your order.', 409)
    }
  }

  // Fresh check against Google Calendar.
  const free = await freeSlots(istDate(start))
  const slot = free.find((s) => s.start === start)
  if (!slot) throw new ConsultError('That time was just taken. Please pick another slot.', 409)

  const now = Date.now()
  const locks = db().collection(LOCKS)
  const { booking, previous } = await db().runTransaction(async (tx) => {
    const snap = await tx.get(ref)
    const c = snap.data() as Consultation
    const lockRef = locks.doc(String(slot.start))
    const lock = await tx.get(lockRef)
    if (c.status === 'void') throw new ConsultError('This order was cancelled.', 410)
    if (lock.exists) throw new ConsultError('That time was just taken. Please pick another slot.', 409)

    const existing = upcoming(c, now)
    if (!existing && sessionsUsed(c) >= c.sessionsAllowed) {
      throw new ConsultError('You have used all the consultations included with your order.', 409)
    }

    let next: Booking
    if (existing) {
      tx.delete(locks.doc(String(existing.start)))
      next = {
        ...existing,
        start: slot.start,
        end: slot.end,
        rescheduleCount: existing.rescheduleCount + 1,
        reminder24hSent: false,
        reminder1hSent: false,
        updatedAt: now,
      }
    } else {
      next = {
        id: randomUUID(),
        sessionNumber: sessionsUsed(c) + 1,
        start: slot.start,
        end: slot.end,
        status: 'scheduled',
        calendarEventId: null,
        callPhone,
        language,
        rescheduleCount: 0,
        reminder24hSent: false,
        reminder1hSent: false,
        createdAt: now,
        updatedAt: now,
      }
    }
    tx.set(lockRef, { orderId, bookingId: next.id, start: slot.start, createdAt: now })
    const bookings = existing ? c.bookings.map((b) => (b.id === existing.id ? next : b)) : [...c.bookings, next]
    tx.update(ref, {
      bookings,
      intake,
      status: 'booked',
      feedbackDueAt: slot.end + feedbackDelayMinutes() * 60 * 1000,
      followUpFrom: null,
      nextSessionDueAt: null,
      updatedAt: now,
    })
    return { booking: next, previous: existing }
  })

  // Calendar after the transaction; undo the Firestore change if Google fails.
  const after = { ...before, intake, bookings: [] as Booking[] }
  try {
    if (previous?.calendarEventId) {
      await updateEvent(previous.calendarEventId, eventInput(after, booking))
    } else {
      const eventId = await createEvent(eventInput(after, booking))
      booking.calendarEventId = eventId
      await db().runTransaction(async (tx) => {
        const c = (await tx.get(ref)).data() as Consultation
        tx.update(ref, {
          bookings: c.bookings.map((b) => (b.id === booking.id ? { ...b, calendarEventId: eventId } : b)),
        })
      })
    }
  } catch (error) {
    console.error('[Consultation] Calendar write failed, undoing booking:', error)
    await db().runTransaction(async (tx) => {
      const c = (await tx.get(ref)).data() as Consultation
      tx.delete(locks.doc(String(booking.start)))
      if (previous) tx.set(locks.doc(String(previous.start)), { orderId, bookingId: previous.id, start: previous.start, createdAt: now })
      const bookings = previous
        ? c.bookings.map((b) => (b.id === booking.id ? previous : b))
        : c.bookings.filter((b) => b.id !== booking.id)
      const restored = { ...c, bookings }
      tx.update(ref, {
        bookings,
        intake: before.intake,
        status: statusFor(restored),
        feedbackDueAt: before.feedbackDueAt ?? null,
        updatedAt: Date.now(),
      })
    })
    const message = error instanceof CalendarError ? error.message : 'Could not save your booking.'
    throw new ConsultError(`${message} Please try again.`, 502)
  }

  const sent = await sendConsultWhatsApp({
    kind: previous ? 'rescheduled' : 'booked',
    destination: booking.callPhone,
    userName: before.customerName,
    params: [firstName(before.customerName), formatDate(booking.start), formatTime(booking.start), nutritionistNumber()],
    urlButtonParam: makeToken(orderId),
  })
  if (!sent.ok) console.error('[Consultation] Booking confirmation WhatsApp failed:', sent.error)

  const { c: latest } = await loadByToken(token)
  return { ...view(latest, await getAvailability()), rescheduled: Boolean(previous) }
}

export async function cancelBooking(token: string) {
  const { ref } = await loadByToken(token)
  const now = Date.now()
  const cancelled = await db().runTransaction(async (tx) => {
    const c = (await tx.get(ref)).data() as Consultation
    const existing = upcoming(c, now)
    if (!existing) throw new ConsultError('You have no upcoming consultation to cancel.', 404)
    tx.delete(db().collection(LOCKS).doc(String(existing.start)))
    const bookings = c.bookings.map((b) =>
      b.id === existing.id ? { ...b, status: 'cancelled' as const, updatedAt: now } : b
    )
    tx.update(ref, { bookings, status: statusFor({ ...c, bookings }, now), feedbackDueAt: null, updatedAt: now })
    return existing
  })
  if (cancelled.calendarEventId) {
    await deleteEvent(cancelled.calendarEventId).catch((e) => console.error('[Consultation] delete event:', e))
  }
  const { c } = await loadByToken(token)
  return view(c, await getAvailability())
}

// ─── Reminders (run every 15 minutes) ────────────────────────────────────────

export async function runReminders(now = Date.now()) {
  const snap = await db().collection(CONSULTATIONS).where('status', '==', 'booked').get()
  const report = { checked: snap.size, sent24h: 0, sent1h: 0, closed: 0, failed: 0 }

  for (const doc of snap.docs) {
    const c = doc.data() as Consultation
    const b = upcoming(c, now)
    if (!b) {
      await doc.ref.update({ status: statusFor(c, now), updatedAt: now })
      report.closed += 1
      continue
    }

    const untilStart = b.start - now
    let kind: '24h' | '1h' | null = null
    if (!b.reminder1hSent && untilStart > 0 && untilStart <= HOUR_MS) kind = '1h'
    else if (!b.reminder24hSent && untilStart > HOUR_MS && untilStart <= 24 * HOUR_MS && b.start - b.updatedAt > 24 * HOUR_MS) {
      kind = '24h'
    }
    if (!kind) continue

    const sent = await sendConsultWhatsApp({
      kind: 'reminder',
      destination: b.callPhone,
      userName: c.customerName,
      params: [firstName(c.customerName), formatDate(b.start), formatTime(b.start), nutritionistNumber()],
    })
    if (!sent.ok) {
      report.failed += 1
      continue
    }
    const flags = kind === '1h' ? { reminder1hSent: true, reminder24hSent: true } : { reminder24hSent: true }
    await db().runTransaction(async (tx) => {
      const fresh = (await tx.get(doc.ref)).data() as Consultation
      tx.update(doc.ref, {
        bookings: fresh.bookings.map((item) => (item.id === b.id && item.start === b.start ? { ...item, ...flags } : item)),
      })
    })
    if (kind === '1h') report.sent1h += 1
    else report.sent24h += 1
  }
  return { ...report, feedback: await runFeedbackRequests(now), nextSession: await runNextSessionInvites(now) }
}

// ─── Feedback after the consultation ─────────────────────────────────────────

/** The latest session that has ended (not cancelled), which feedback is about. */
function lastEndedBooking(c: Consultation, now = Date.now()) {
  return (
    [...c.bookings]
      .filter((b) => b.status !== 'cancelled' && b.end <= now)
      .sort((a, b) => b.end - a.end)[0] || null
  )
}

async function runFeedbackRequests(now: number) {
  const snap = await db().collection(CONSULTATIONS).where('feedbackDueAt', '<=', now).get()
  const report = { due: snap.size, sent: 0, failed: 0, skipped: 0 }

  for (const doc of snap.docs) {
    const c = doc.data() as Consultation
    const b = lastEndedBooking(c, now)
    const giveUp = (c.feedbackDueAt || 0) < now - 24 * HOUR_MS
    if (c.status === 'void' || !b || b.feedbackSentAt || b.status === 'no_show' || giveUp) {
      await doc.ref.update({ feedbackDueAt: null })
      report.skipped += 1
      continue
    }
    const sent = await sendConsultWhatsApp({
      kind: 'feedback',
      destination: b.callPhone,
      userName: c.customerName,
      params: [firstName(c.customerName)],
      urlButtonParam: makeToken(c.orderId),
    })
    if (!sent.ok) {
      report.failed += 1 // retried on the next run, for up to 24 hours
      continue
    }
    await db().runTransaction(async (tx) => {
      const fresh = (await tx.get(doc.ref)).data() as Consultation
      tx.update(doc.ref, {
        feedbackDueAt: null,
        bookings: fresh.bookings.map((item) => (item.id === b.id ? { ...item, feedbackSentAt: Date.now() } : item)),
      })
    })
    report.sent += 1
  }
  return report
}

export interface FeedbackView {
  firstName: string
  sessionNumber: number
  dateLabel: string
  submitted: Feedback | null
  reviewUrl: string | null
  nextSession: { number: number; sessionsLeft: number; bookUrl: string } | null
}

export async function getFeedbackTarget(token: string): Promise<FeedbackView> {
  const { c } = await loadByToken(token)
  const b = lastEndedBooking(c)
  if (!b) throw new ConsultError('Your consultation has not happened yet. You can share feedback after the call.', 404)
  return {
    firstName: firstName(c.customerName),
    sessionNumber: b.sessionNumber,
    dateLabel: `${formatDate(b.start)} at ${formatTime(b.start)}`,
    submitted: b.feedback || null,
    reviewUrl: reviewUrl(),
    nextSession: !upcoming(c) && sessionsUsed(c) < c.sessionsAllowed ? { number: sessionsUsed(c) + 1, sessionsLeft: c.sessionsAllowed - sessionsUsed(c), bookUrl: bookingLink(c.orderId) } : null,
  }
}

export async function submitFeedback(token: string, input: { rating?: unknown; helpful?: unknown; comments?: unknown }) {
  const { ref, c, orderId } = await loadByToken(token)
  const rating = Math.round(Number(input.rating))
  if (!(rating >= 1 && rating <= 5)) throw new ConsultError('Please choose a rating from 1 to 5 stars.')
  const feedback: Feedback = {
    rating,
    helpful: String(input.helpful || '').trim().slice(0, 40),
    comments: String(input.comments || '').trim().slice(0, 1000),
    submittedAt: Date.now(),
  }
  const target = lastEndedBooking(c)
  if (!target) throw new ConsultError('Your consultation has not happened yet. You can share feedback after the call.', 404)

  await db().runTransaction(async (tx) => {
    const fresh = (await tx.get(ref)).data() as Consultation
    tx.update(ref, {
      bookings: fresh.bookings.map((b) => (b.id === target.id ? { ...b, feedback } : b)),
      updatedAt: Date.now(),
    })
    tx.set(db().collection(FEEDBACK).doc(`${orderId}_${target.id}`), {
      orderId,
      orderName: c.orderName,
      customerName: c.customerName,
      phone: c.phone,
      pack: c.pack,
      sessionNumber: target.sessionNumber,
      consultationStart: target.start,
      language: target.language,
      mode: c.mode,
      ...feedback,
    })
  })
  return getFeedbackTarget(token)
}

// ─── Diet plan shared after a session ────────────────────────────────────────
// The nutritionist writes the plan in the CRM (booking.dietPlan) and presses
// "Send plan". That copies it to booking.sharedPlan, which the customer sees
// on /consultation/plan, and sends the WhatsApp message with the link.

export function planLink(orderId: string) {
  return `${siteUrl()}/consultation/plan?t=${makeToken(orderId)}`
}

export interface PlanView {
  firstName: string
  packLabel: string
  plans: { sessionNumber: number; dateLabel: string; plan: string; data: PlanData | null; sentAt: number }[]
}

export async function getPlans(token: string): Promise<PlanView> {
  const { c } = await loadByToken(token)
  const plans = c.bookings
    .filter((b) => b.status === 'completed' && b.planSentAt && (b.sharedPlan || planHasContent(b.sharedPlanData)))
    .sort((a, b) => b.sessionNumber - a.sessionNumber)
    .map((b) => ({
      sessionNumber: b.sessionNumber,
      dateLabel: formatDate(b.start),
      plan: b.sharedPlan || '',
      data: planHasContent(b.sharedPlanData) ? (b.sharedPlanData as PlanData) : null,
      sentAt: b.planSentAt as number,
    }))
  return { firstName: firstName(c.customerName), packLabel: PACKS[c.pack].label, plans }
}

export async function sendDietPlan(orderId: string, bookingId: string) {
  const ref = db().collection(CONSULTATIONS).doc(orderId)
  const snap = await ref.get()
  if (!snap.exists) throw new ConsultError('Consultation not found', 404)
  const c = snap.data() as Consultation
  if (c.status === 'void') throw new ConsultError('This order was cancelled', 410)
  const b = c.bookings.find((item) => item.id === bookingId)
  if (!b) throw new ConsultError('Session not found', 404)
  if (b.status !== 'completed') throw new ConsultError('Mark the session completed before sending the plan', 409)
  const data = cleanPlanData(b.planData)
  const structured = planHasContent(data)
  const plan = structured ? planToText(data) : (b.dietPlan || '').trim()
  if (!plan) throw new ConsultError('Write the diet plan before sending it', 400)

  const sent = await sendConsultWhatsApp({
    kind: 'diet_plan',
    destination: b.callPhone || c.phone,
    userName: c.customerName,
    params: [firstName(c.customerName), String(b.sessionNumber)],
    urlButtonParam: makeToken(orderId),
  })
  if (!sent.ok) throw new ConsultError(`WhatsApp message failed: ${sent.error || 'unknown error'}`, 502)

  const sentAt = Date.now()
  await db().runTransaction(async (tx) => {
    const fresh = (await tx.get(ref)).data() as Consultation
    tx.update(ref, {
      updatedAt: sentAt,
      bookings: fresh.bookings.map((item) =>
        item.id === bookingId
          ? { ...item, sharedPlan: plan, sharedPlanData: structured ? data : null, planSentAt: sentAt, updatedAt: sentAt }
          : item,
      ),
    })
  })
  return { ok: true, dryRun: !!sent.dryRun, planSentAt: sentAt, link: planLink(orderId) }
}

// ─── Next session (multi-session packs) ──────────────────────────────────────
// After a completed session with sessions left, the customer gets
// "consultation_next_session" nextSessionDelayDays() later, then one reminder
// nextSessionReminderDays() after that if they still have not booked.

/** Sessions left, nothing booked, and the last session that happened was completed. */
function canBookNext(c: Consultation, now = Date.now()) {
  if (c.status === 'void' || upcoming(c, now)) return false
  if (sessionsUsed(c) >= c.sessionsAllowed) return false
  return c.bookings.some((b) => b.status === 'completed')
}

async function sendNextSessionMessage(c: Consultation) {
  const used = sessionsUsed(c)
  const last = [...c.bookings].filter((b) => b.status === 'completed').sort((a, b) => b.end - a.end)[0]
  return sendConsultWhatsApp({
    kind: 'next_session',
    destination: last?.callPhone || c.phone,
    userName: c.customerName,
    params: [firstName(c.customerName), String(c.sessionsAllowed - used), String(c.sessionsAllowed)],
    urlButtonParam: makeToken(c.orderId),
  })
}

async function runNextSessionInvites(now: number) {
  const snap = await db().collection(CONSULTATIONS).where('followUpFrom', '>', 0).get()
  const report = { pending: snap.size, sent: 0, reminders: 0, scheduled: 0, closed: 0, failed: 0 }
  const day = 24 * HOUR_MS

  for (const doc of snap.docs) {
    const c = doc.data() as Consultation
    if (!canBookNext(c, now)) {
      await doc.ref.update({ followUpFrom: null, nextSessionDueAt: null })
      report.closed += 1
      continue
    }
    const from = c.followUpFrom as number
    const reminderGap = nextSessionReminderDays() * day

    // First pass after the session: record when the message will go, so the CRM can show it.
    if (!c.nextSessionSentAt && !c.nextSessionDueAt) {
      const dueAt = from + nextSessionDelayDays() * day
      await doc.ref.update({ nextSessionDueAt: dueAt })
      c.nextSessionDueAt = dueAt
      report.scheduled += 1
    }

    const isReminder = !!c.nextSessionSentAt
    if (isReminder && (!reminderGap || c.nextSessionReminderSentAt)) {
      await doc.ref.update({ followUpFrom: null, nextSessionDueAt: null })
      report.closed += 1
      continue
    }
    if ((c.nextSessionDueAt || 0) > now) continue

    const sent = await sendNextSessionMessage(c)
    if (!sent.ok) {
      report.failed += 1 // retried on the next run
      continue
    }
    if (isReminder) {
      await doc.ref.update({ nextSessionReminderSentAt: now, followUpFrom: null, nextSessionDueAt: null, updatedAt: now })
      report.reminders += 1
    } else {
      await doc.ref.update({
        nextSessionSentAt: now,
        nextSessionDueAt: reminderGap ? now + reminderGap : null,
        followUpFrom: reminderGap ? from : null,
        updatedAt: now,
      })
      report.sent += 1
    }
  }
  return report
}

/** "Send booking link now" from the CRM. Keeps the automatic reminder after it. */
export async function sendNextSessionNow(orderId: string) {
  const ref = db().collection(CONSULTATIONS).doc(orderId)
  const snap = await ref.get()
  if (!snap.exists) throw new ConsultError('Consultation not found', 404)
  const c = snap.data() as Consultation
  if (c.status === 'void') throw new ConsultError('This order was cancelled', 410)
  if (upcoming(c)) throw new ConsultError('The customer already has a session booked', 409)
  if (sessionsUsed(c) >= c.sessionsAllowed) throw new ConsultError('All sessions are used', 409)

  const sent = await sendNextSessionMessage(c)
  if (!sent.ok) throw new ConsultError(`WhatsApp message failed: ${sent.error || 'unknown error'}`, 502)
  const now = Date.now()
  const reminderGap = nextSessionReminderDays() * 24 * HOUR_MS
  await ref.update({
    nextSessionSentAt: now,
    nextSessionReminderSentAt: null,
    nextSessionDueAt: reminderGap ? now + reminderGap : null,
    followUpFrom: reminderGap ? c.followUpFrom || now : null,
    updatedAt: now,
  })
  return { ok: true, dryRun: !!sent.dryRun, sentAt: now, link: bookingLink(orderId) }
}

// ─── Admin actions from the CRM ──────────────────────────────────────────────

/** Sends the booking invitation again (CRM "Resend invite"). */
export async function resendInvite(orderId: string) {
  const ref = db().collection(CONSULTATIONS).doc(orderId)
  const snap = await ref.get()
  if (!snap.exists) throw new ConsultError('Consultation not found', 404)
  const c = snap.data() as Consultation
  if (c.status === 'void') throw new ConsultError('This order was cancelled', 410)
  if (sessionsUsed(c) >= c.sessionsAllowed) throw new ConsultError('All sessions are used', 409)

  const sent = await sendConsultWhatsApp({
    kind: 'invite',
    destination: c.phone,
    userName: c.customerName,
    params: [firstName(c.customerName), PACKS[c.pack].label, String(c.sessionsAllowed)],
    urlButtonParam: makeToken(orderId),
  })
  const now = Date.now()
  // A failed resend keeps the earlier successful send time.
  await ref.update(
    sent.ok
      ? { inviteSentAt: now, inviteError: null, updatedAt: now }
      : { inviteError: sent.error || 'unknown error', updatedAt: now },
  )
  if (!sent.ok) throw new ConsultError(`WhatsApp message failed: ${sent.error || 'unknown error'}`, 502)
  return { ok: true, dryRun: !!sent.dryRun, sentAt: now, link: bookingLink(orderId) }
}

/** Dates and free slots for booking on the customer's behalf (CRM). */
export async function adminSlots(orderId: string, date?: string) {
  const token = makeToken(orderId)
  const session = await getSession(token)
  return {
    dates: session.dates,
    upcoming: session.upcoming,
    sessionsLeft: session.sessionsLeft,
    slots: date ? await getSlots(token, date) : [],
  }
}

/** Books (or moves the upcoming session) for the customer from the CRM. Sends the usual WhatsApp + calendar event. */
export async function adminBook(orderId: string, input: { start: number; language?: Language }) {
  return bookSlot(makeToken(orderId), { start: Number(input.start), language: input.language || 'english' }, { admin: true })
}
