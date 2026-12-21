import { NextRequest, NextResponse } from 'next/server'
import { sendDietPlan } from '@/lib/consultation/service'
import { errorResponse, secretMatches } from '@/lib/consultation/http'

export const dynamic = 'force-dynamic'

// Called by the CRM when the nutritionist presses "Send plan on WhatsApp".
// Header: Authorization: Bearer <CRON_SECRET> (the CRM sends CONSULT_CRON_SECRET).
// Body: { orderId, bookingId }
export async function POST(request: NextRequest) {
  const auth = request.headers.get('authorization') || ''
  if (!secretMatches(auth.replace(/^Bearer\s+/i, ''), process.env.CRON_SECRET)) {
    return NextResponse.json({ error: 'Not allowed' }, { status: 401 })
  }
  try {
    const body = await request.json().catch(() => ({}))
    const orderId = String(body.orderId || '')
    const bookingId = String(body.bookingId || '')
    if (!/^\d{1,20}$/.test(orderId) || !bookingId) {
      return NextResponse.json({ error: 'orderId and bookingId are required' }, { status: 400 })
    }
    return NextResponse.json(await sendDietPlan(orderId, bookingId))
  } catch (error) {
    return errorResponse(error)
  }
}
