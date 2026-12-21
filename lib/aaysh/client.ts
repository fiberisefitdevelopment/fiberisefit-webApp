import type { AwbTrackingResult } from '@/lib/shiprocket/client'

/**
 * Aaysh Express (Air Express) — shipment tracking for the public /track page.
 * Server-only: uses the account login, never exposed to the browser.
 */

const REQUEST_TIMEOUT_MS = 10_000

function getConfig() {
  return {
    baseUrl: (process.env.AAYSH_EXPRESS_BASE_URL?.trim() || 'https://aaysh.onrender.com').replace(/\/+$/, ''),
    email: process.env.AAYSH_EXPRESS_EMAIL?.trim() ?? '',
    password: process.env.AAYSH_EXPRESS_PASSWORD ?? '',
    // Aaysh reports the pickup location's name ("Primary") as the origin; show the city instead.
    originLabel: process.env.AAYSH_EXPRESS_ORIGIN_LABEL?.trim() || 'Noida, Uttar Pradesh',
  }
}

export function isAayshConfigured(): boolean {
  const { email, password } = getConfig()
  return Boolean(email && password)
}

let cachedToken: string | null = null
let cachedTokenExpiresAt = 0

async function fetchWithTimeout(url: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
  try {
    return await fetch(url, { ...init, signal: controller.signal, cache: 'no-store' })
  } finally {
    clearTimeout(timeout)
  }
}

async function getToken(forceRefresh = false): Promise<string> {
  if (!forceRefresh && cachedToken && Date.now() < cachedTokenExpiresAt) return cachedToken

  const { baseUrl, email, password } = getConfig()
  if (!email || !password) throw new Error('Aaysh Express credentials are not configured.')

  const res = await fetchWithTimeout(`${baseUrl}/api/user/external/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  if (!res.ok) throw new Error(`Aaysh Express login failed (${res.status})`)

  const data = (await res.json()) as {
    token?: string
    accessToken?: string
    access_token?: string
    expires_in?: number
  }
  const token = data.token || data.accessToken || data.access_token
  if (!token) throw new Error('Aaysh Express login returned no token.')

  cachedToken = token
  // Refresh a little early; default to 12 h when the API doesn't say.
  const ttlMs = data.expires_in ? data.expires_in * 1000 : 12 * 60 * 60 * 1000
  cachedTokenExpiresAt = Date.now() + ttlMs - 5 * 60 * 1000
  return token
}

interface AayshTrackResponse {
  tracking_data?: {
    shipment_status?: string
    shipment_track?: Array<{
      awb?: string
      courier?: string
      current_status?: string
      pickup_location?: string
      origin?: string
      destination?: string
      edd?: string
      expected_delivery_date?: string
    }>
    shipment_track_activities?: Array<{
      date?: string
      status?: string
      activity?: string
      location?: string
    }>
    track_url?: string
  }
}

/** "[MCDO] VEHICLE OUT / DISPATCHED TO BHIWANDI HUB" → "Vehicle Out / Dispatched To Bhiwandi Hub" */
function tidyText(value: string): string {
  const text = value.replace(/^\s*\[[^\]]*\]\s*/, '').trim()
  // Title-case only the ALL-CAPS parts, so "MUMBAI, Maharashtra" becomes "Mumbai, Maharashtra".
  return text
    .split(',')
    .map((part) =>
      /[A-Z]/.test(part) && part === part.toUpperCase()
        ? part.toLowerCase().replace(/(^|[\s/(-])([a-z])/g, (_m, sep: string, ch: string) => sep + ch.toUpperCase())
        : part
    )
    .join(',')
}

/** Returns null when Aaysh has no shipment for this AWB. */
export async function trackAayshByAwb(awb: string): Promise<AwbTrackingResult | null> {
  const { baseUrl, originLabel } = getConfig()
  const url = `${baseUrl}/api/track/awb/${encodeURIComponent(awb)}`

  let token = await getToken()
  let res = await fetchWithTimeout(url, { headers: { Authorization: `Bearer ${token}` } })
  if (res.status === 401) {
    token = await getToken(true)
    res = await fetchWithTimeout(url, { headers: { Authorization: `Bearer ${token}` } })
  }

  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Aaysh Express track failed (${res.status})`)

  const data = (await res.json()) as AayshTrackResponse
  const tracking = data.tracking_data
  const shipment = tracking?.shipment_track?.[0]
  if (!tracking || !shipment) return null

  // Aaysh lists activities oldest first; the page expects newest first.
  const activities = (tracking.shipment_track_activities ?? [])
    .map((activity) => ({
      date: activity.date ?? '',
      status: tidyText(activity.activity || activity.status || ''),
      location: tidyText(activity.location ?? ''),
    }))
    .filter((activity) => activity.status || activity.location || activity.date)
    .reverse()

  const origin =
    !shipment.origin || shipment.origin === shipment.pickup_location ? originLabel : tidyText(shipment.origin)

  return {
    awb: shipment.awb || awb,
    status: shipment.current_status || tracking.shipment_status || 'In transit',
    courier: tidyText(shipment.courier ?? ''),
    origin,
    destination: tidyText(shipment.destination ?? ''),
    estimatedDelivery: shipment.edd || shipment.expected_delivery_date || '',
    trackingUrl: tracking.track_url ?? '',
    activities,
  }
}
