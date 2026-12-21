import { NextRequest, NextResponse } from 'next/server'
import { isAayshConfigured, trackAayshByAwb } from '@/lib/aaysh/client'
import { trackShipmentByAwb } from '@/lib/shiprocket/client'
import { getClientIp, isRateLimited } from '@/lib/support/rate-limiter'

export const dynamic = 'force-dynamic'

const AWB_PATTERN = /^[A-Za-z0-9-]{6,30}$/

function shiprocketConfigured(): boolean {
  return Boolean(
    process.env.SHIPROCKET_TOKEN?.trim() ||
      (process.env.SHIPROCKET_EMAIL?.trim() && process.env.SHIPROCKET_PASSWORD)
  )
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request)
  if (isRateLimited(`track:${ip}`, { limit: 10, windowMs: 60_000 })) {
    return NextResponse.json(
      { error: 'Too many tracking requests. Please wait a minute and try again.' },
      { status: 429 }
    )
  }

  const body = await request.json().catch(() => ({}))
  const awb = typeof body.awb === 'string' ? body.awb.trim() : ''

  if (!AWB_PATTERN.test(awb)) {
    return NextResponse.json(
      { error: 'Enter a valid AWB number.' },
      { status: 400 }
    )
  }

  // Current shipments go through Aaysh Express; Shiprocket is only a fallback for older orders.
  const providers = [
    { name: 'Aaysh Express', enabled: isAayshConfigured(), track: trackAayshByAwb },
    { name: 'Shiprocket', enabled: shiprocketConfigured(), track: trackShipmentByAwb },
  ].filter((provider) => provider.enabled)

  let failures = 0
  for (const provider of providers) {
    try {
      const shipment = await provider.track(awb)
      if (shipment) return NextResponse.json({ shipment })
    } catch (error) {
      failures += 1
      console.error(`${provider.name} AWB tracking failed`, error instanceof Error ? error.message : error)
    }
  }

  if (providers.length === 0 || failures === providers.length) {
    return NextResponse.json(
      { error: 'Tracking is temporarily unavailable. Please try again shortly.' },
      { status: 503 }
    )
  }

  return NextResponse.json(
    { error: 'No shipment found for this AWB number.' },
    { status: 404 }
  )
}
