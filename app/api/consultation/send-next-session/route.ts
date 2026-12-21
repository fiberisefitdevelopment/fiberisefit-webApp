import { NextRequest, NextResponse } from 'next/server'
import { sendNextSessionNow } from '@/lib/consultation/service'
import { errorResponse, secretMatches } from '@/lib/consultation/http'

export const dynamic = 'force-dynamic'

// Called by the CRM's "Send booking link now" button.
// Header: Authorization: Bearer <CRON_SECRET>. Body: { orderId }
export async function POST(request: NextRequest) {
  const auth = request.headers.get('authorization') || ''
  if (!secretMatches(auth.replace(/^Bearer\s+/i, ''), process.env.CRON_SECRET)) {
    return NextResponse.json({ error: 'Not allowed' }, { status: 401 })
  }
  try {
    const body = await request.json().catch(() => ({}))
    const orderId = String(body.orderId || '')
    if (!/^\d{1,20}$/.test(orderId)) return NextResponse.json({ error: 'orderId is required' }, { status: 400 })
    return NextResponse.json(await sendNextSessionNow(orderId))
  } catch (error) {
    return errorResponse(error)
  }
}
