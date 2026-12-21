import { NextRequest, NextResponse } from 'next/server'
import { adminBook, adminSlots, resendInvite } from '@/lib/consultation/service'
import { errorResponse, secretMatches } from '@/lib/consultation/http'

export const dynamic = 'force-dynamic'

// Actions the CRM performs for the nutritionist.
// Header: Authorization: Bearer <CRON_SECRET>
// Body: { action: 'resend_invite' | 'slots' | 'book', orderId, date?, start?, language? }
export async function POST(request: NextRequest) {
  const auth = request.headers.get('authorization') || ''
  if (!secretMatches(auth.replace(/^Bearer\s+/i, ''), process.env.CRON_SECRET)) {
    return NextResponse.json({ error: 'Not allowed' }, { status: 401 })
  }
  try {
    const body = await request.json().catch(() => ({}))
    const orderId = String(body.orderId || '')
    if (!/^\d{1,20}$/.test(orderId)) return NextResponse.json({ error: 'orderId is required' }, { status: 400 })

    switch (body.action) {
      case 'resend_invite':
        return NextResponse.json(await resendInvite(orderId))
      case 'slots':
        return NextResponse.json(await adminSlots(orderId, typeof body.date === 'string' ? body.date : undefined))
      case 'book': {
        const language = body.language === 'hindi' ? 'hindi' : 'english'
        return NextResponse.json(await adminBook(orderId, { start: Number(body.start), language }))
      }
      default:
        return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
    }
  } catch (error) {
    return errorResponse(error)
  }
}
