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

const DAY_MS = 24 * 60 * 60 * 1000
const MIN_MS = 60 * 1000

export interface Slot {
  start: number
  end: number
}

/** "YYYY-MM-DD" for the IST calendar day containing `ms`. */
export function istDate(ms: number) {
  return new Date(ms + IST_OFFSET_MIN * MIN_MS).toISOString().slice(0, 10)
}

function weekday(date: string) {
  return new Date(`${date}T00:00:00Z`).getUTCDay()
}

/** Working days a customer may pick, starting today (IST). */
export function bookableDates(now = Date.now()) {
  const dates: string[] = []
  for (let i = 0; i < BOOK_AHEAD_DAYS; i += 1) {
    const date = istDate(now + i * DAY_MS)
    if (WORKING_DAYS.includes(weekday(date))) dates.push(date)
  }
  return dates
}

/** Every slot of a working day, ignoring whether it is free. */
export function daySlots(date: string): Slot[] {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)
  if (!match) return []
  const midnightUtc = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) - IST_OFFSET_MIN * MIN_MS
  const slots: Slot[] = []
  for (let minute = OPEN_HOUR * 60; minute + SLOT_MINUTES <= CLOSE_HOUR * 60; minute += SLOT_MINUTES) {
    const start = midnightUtc + minute * MIN_MS
    slots.push({ start, end: start + SLOT_MINUTES * MIN_MS })
  }
  return slots
}

/** Slots on `date` that are open, far enough ahead, and free in Google Calendar. */
export async function freeSlots(date: string, now = Date.now()): Promise<Slot[]> {
  if (!bookableDates(now).includes(date)) return []
  const earliest = now + minNoticeMinutes() * MIN_MS
  const candidates = daySlots(date).filter((slot) => slot.start >= earliest)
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
