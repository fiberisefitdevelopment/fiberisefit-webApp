import {
  BOOK_AHEAD_DAYS,
  CLOSE_HOUR,
  IST_OFFSET_MIN,
  OPEN_HOUR,
  SLOT_MINUTES,
  TIMEZONE,
  WORKING_DAYS,
  minNoticeMinutes,
} from './config'
import { busyRanges } from './google-calendar'
import { adminDb } from '@/lib/firebase/admin'

const DAY_MS = 24 * 60 * 60 * 1000
const MIN_MS = 60 * 1000

export interface Slot {
  start: number
  end: number
}

// ─── Availability (editable in the CRM) ──────────────────────────────────────
// Firestore consultation_settings/availability. Missing fields fall back to
// the defaults in config.ts. Blocked entries without from/to block the whole day.

export interface BlockedRange {
  date: string // YYYY-MM-DD (IST)
  from?: string // "HH:MM", optional
  to?: string // "HH:MM", optional
  reason?: string
}

export interface Availability {
  workingDays: number[] // 0 = Sunday
  openTime: string // "HH:MM"
  closeTime: string // "HH:MM"
  blocked: BlockedRange[]
}

const pad = (n: number) => String(n).padStart(2, '0')
export const DEFAULT_AVAILABILITY: Availability = {
  workingDays: WORKING_DAYS,
  openTime: `${pad(OPEN_HOUR)}:00`,
  closeTime: `${pad(CLOSE_HOUR)}:00`,
  blocked: [],
}

const AVAILABILITY_CACHE_MS = 60 * 1000
let availabilityCache: { at: number; value: Availability } | null = null

function minutesOf(time: string | undefined, fallback: number) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(String(time || ''))
  if (!match) return fallback
  const value = Number(match[1]) * 60 + Number(match[2])
  return value >= 0 && value <= 24 * 60 ? value : fallback
}

export async function getAvailability(): Promise<Availability> {
  if (availabilityCache && Date.now() - availabilityCache.at < AVAILABILITY_CACHE_MS) return availabilityCache.value
  let value = DEFAULT_AVAILABILITY
  try {
    const snap = adminDb ? await adminDb.collection('consultation_settings').doc('availability').get() : null
    const data = snap?.data() as Partial<Availability> | undefined
    if (data) {
      value = {
        workingDays: Array.isArray(data.workingDays) && data.workingDays.length ? data.workingDays.map(Number) : DEFAULT_AVAILABILITY.workingDays,
        openTime: data.openTime || DEFAULT_AVAILABILITY.openTime,
        closeTime: data.closeTime || DEFAULT_AVAILABILITY.closeTime,
        blocked: Array.isArray(data.blocked) ? data.blocked.filter((b) => /^\d{4}-\d{2}-\d{2}$/.test(String(b?.date))) : [],
      }
    }
  } catch (error) {
    console.error('[Consultation] Could not read availability, using defaults:', error)
  }
  availabilityCache = { at: Date.now(), value }
  return value
}

const wholeDayBlocked = (a: Availability, date: string) => a.blocked.some((b) => b.date === date && !b.from && !b.to)

/** "YYYY-MM-DD" for the IST calendar day containing `ms`. */
export function istDate(ms: number) {
  return new Date(ms + IST_OFFSET_MIN * MIN_MS).toISOString().slice(0, 10)
}

function weekday(date: string) {
  return new Date(`${date}T00:00:00Z`).getUTCDay()
}

/** Working days a customer may pick, starting today (IST). */
export function bookableDates(now = Date.now(), a: Availability = DEFAULT_AVAILABILITY) {
  const dates: string[] = []
  for (let i = 0; i < BOOK_AHEAD_DAYS; i += 1) {
    const date = istDate(now + i * DAY_MS)
    if (a.workingDays.includes(weekday(date)) && !wholeDayBlocked(a, date)) dates.push(date)
  }
  return dates
}

/** Every slot of a working day, ignoring whether it is free. */
export function daySlots(date: string, a: Availability = DEFAULT_AVAILABILITY): Slot[] {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)
  if (!match) return []
  const midnightUtc = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) - IST_OFFSET_MIN * MIN_MS
  const open = minutesOf(a.openTime, OPEN_HOUR * 60)
  const close = minutesOf(a.closeTime, CLOSE_HOUR * 60)
  const blocks = a.blocked
    .filter((b) => b.date === date)
    .map((b) => ({ from: minutesOf(b.from, 0), to: minutesOf(b.to, 24 * 60) }))
  const slots: Slot[] = []
  for (let minute = open; minute + SLOT_MINUTES <= close; minute += SLOT_MINUTES) {
    if (blocks.some((b) => b.from < minute + SLOT_MINUTES && b.to > minute)) continue
    const start = midnightUtc + minute * MIN_MS
    slots.push({ start, end: start + SLOT_MINUTES * MIN_MS })
  }
  return slots
}

/** Slots on `date` that are open, far enough ahead, and free in Google Calendar. */
export async function freeSlots(date: string, now = Date.now(), availability?: Availability): Promise<Slot[]> {
  const a = availability || (await getAvailability())
  if (!bookableDates(now, a).includes(date)) return []
  const earliest = now + minNoticeMinutes() * MIN_MS
  const candidates = daySlots(date, a).filter((slot) => slot.start >= earliest)
  if (!candidates.length) return []
  const busy = await busyRanges(candidates[0].start, candidates[candidates.length - 1].end)
  return candidates.filter((slot) => !busy.some((range) => range.start < slot.end && range.end > slot.start))
}

export function formatDate(ms: number) {
  return new Date(ms).toLocaleDateString('en-IN', {
    timeZone: TIMEZONE,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
}

export function formatTime(ms: number) {
  return new Date(ms).toLocaleTimeString('en-IN', {
    timeZone: TIMEZONE,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}
