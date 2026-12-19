import { createSign } from 'node:crypto'
import { TIMEZONE } from './config'

// Google Calendar access, two ways (plain fetch, no googleapis package):
// 1. OAuth refresh token of developer@ (GOOGLE_CALENDAR_OAUTH_CLIENT_ID / _SECRET /
//    GOOGLE_CALENDAR_REFRESH_TOKEN), created once with scripts/google-calendar-auth.mjs.
// 2. Service account acting as GOOGLE_CALENDAR_IMPERSONATE (domain-wide delegation).
// The refresh token is used when it is set.

const SCOPES = [
  'https://www.googleapis.com/auth/calendar.events',
  'https://www.googleapis.com/auth/calendar.readonly',
].join(' ')

const API = 'https://www.googleapis.com/calendar/v3'

interface ServiceAccount {
  client_email: string
  private_key: string
}

let cached: { token: string; expiresAt: number } | null = null

export class CalendarError extends Error {
  status: number
  constructor(message: string, status = 502) {
    super(message)
    this.name = 'CalendarError'
    this.status = status
  }
}

function serviceAccount(): ServiceAccount {
  const raw = process.env.GOOGLE_CALENDAR_SERVICE_ACCOUNT_KEY
  if (!raw) {
    throw new CalendarError('Google Calendar is not connected: set GOOGLE_CALENDAR_REFRESH_TOKEN or GOOGLE_CALENDAR_SERVICE_ACCOUNT_KEY', 503)
  }
  let parsed: ServiceAccount
  try {
    parsed = JSON.parse(raw)
  } catch {
    throw new CalendarError('GOOGLE_CALENDAR_SERVICE_ACCOUNT_KEY is not valid JSON', 503)
  }
  if (!parsed.client_email || !parsed.private_key) {
    throw new CalendarError('Service account JSON is missing client_email or private_key', 503)
  }
  return { client_email: parsed.client_email, private_key: parsed.private_key.replace(/\\n/g, '\n') }
}

export function calendarId() {
  const id = process.env.GOOGLE_CONSULT_CALENDAR_ID
  if (!id) throw new CalendarError('GOOGLE_CONSULT_CALENDAR_ID is not set', 503)
  return id
}

async function tokenFromRefreshToken() {
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: process.env.GOOGLE_CALENDAR_OAUTH_CLIENT_ID || '',
      client_secret: process.env.GOOGLE_CALENDAR_OAUTH_CLIENT_SECRET || '',
      refresh_token: process.env.GOOGLE_CALENDAR_REFRESH_TOKEN || '',
    }),
  })
  const body = await response.json().catch(() => ({}))
  if (!response.ok || !body.access_token) {
    console.error('[Calendar] Refresh token sign-in failed:', body)
    throw new CalendarError(
      `Google sign-in failed: ${body.error_description || body.error || response.status}. Run scripts/google-calendar-auth.mjs again.`,
      503
    )
  }
  cached = { token: body.access_token, expiresAt: Date.now() + Number(body.expires_in || 3600) * 1000 }
  return cached.token
}

async function accessToken() {
  if (cached && cached.expiresAt > Date.now() + 60_000) return cached.token
  if (process.env.GOOGLE_CALENDAR_REFRESH_TOKEN) return tokenFromRefreshToken()

  const account = serviceAccount()
  const now = Math.floor(Date.now() / 1000)
  const claims: Record<string, string | number> = {
    iss: account.client_email,
    scope: SCOPES,
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  }
  if (process.env.GOOGLE_CALENDAR_IMPERSONATE) claims.sub = process.env.GOOGLE_CALENDAR_IMPERSONATE

  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url')
  const unsigned = `${encode({ alg: 'RS256', typ: 'JWT' })}.${encode(claims)}`
  const signature = createSign('RSA-SHA256').update(unsigned).sign(account.private_key, 'base64url')

  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${unsigned}.${signature}`,
    }),
  })
  const body = await response.json().catch(() => ({}))
  if (!response.ok || !body.access_token) {
    console.error('[Calendar] Token request failed:', body)
    throw new CalendarError(
      `Google sign-in failed: ${body.error_description || body.error || response.status}`,
      503
    )
  }
  cached = { token: body.access_token, expiresAt: Date.now() + Number(body.expires_in || 3600) * 1000 }
  return cached.token
}

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${await accessToken()}`,
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
    cache: 'no-store',
  })
  if (response.status === 204) return undefined as T
  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    console.error(`[Calendar] ${init.method || 'GET'} ${path} failed:`, body)
    throw new CalendarError(body?.error?.message || `Calendar request failed (${response.status})`, response.status)
  }
  return body as T
}

export interface BusyRange {
  start: number
  end: number
}

export async function busyRanges(timeMin: number, timeMax: number): Promise<BusyRange[]> {
  const id = calendarId()
  const body = await call<{ calendars: Record<string, { busy?: { start: string; end: string }[]; errors?: unknown[] }> }>(
    '/freeBusy',
    {
      method: 'POST',
      body: JSON.stringify({
        timeMin: new Date(timeMin).toISOString(),
        timeMax: new Date(timeMax).toISOString(),
        timeZone: TIMEZONE,
        items: [{ id }],
      }),
    }
  )
  const entry = body.calendars?.[id]
  if (!entry || entry.errors?.length) {
    console.error('[Calendar] freeBusy error for calendar:', entry?.errors)
    throw new CalendarError('Could not read the consultation calendar. Check that it is shared correctly.', 503)
  }
  return (entry.busy || []).map((range) => ({
    start: new Date(range.start).getTime(),
    end: new Date(range.end).getTime(),
  }))
}

export interface EventInput {
  summary: string
  description: string
  start: number
  end: number
  orderId: string
  bookingId: string
}

function eventBody(input: EventInput) {
  return {
    summary: input.summary,
    description: input.description,
    start: { dateTime: new Date(input.start).toISOString(), timeZone: TIMEZONE },
    end: { dateTime: new Date(input.end).toISOString(), timeZone: TIMEZONE },
    extendedProperties: { private: { orderId: input.orderId, bookingId: input.bookingId } },
    reminders: { useDefault: false, overrides: [{ method: 'popup', minutes: 10 }] },
  }
}

export async function createEvent(input: EventInput) {
  const event = await call<{ id: string }>(`/calendars/${encodeURIComponent(calendarId())}/events`, {
    method: 'POST',
    body: JSON.stringify(eventBody(input)),
  })
  return event.id
}

export async function updateEvent(eventId: string, input: EventInput) {
  await call(`/calendars/${encodeURIComponent(calendarId())}/events/${encodeURIComponent(eventId)}`, {
    method: 'PATCH',
    body: JSON.stringify(eventBody(input)),
  })
}

export async function deleteEvent(eventId: string) {
  try {
    await call(`/calendars/${encodeURIComponent(calendarId())}/events/${encodeURIComponent(eventId)}`, {
      method: 'DELETE',
    })
  } catch (error) {
    // Already gone is fine.
    if (error instanceof CalendarError && (error.status === 404 || error.status === 410)) return
    throw error
  }
}
