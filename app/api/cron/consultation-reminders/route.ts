import { NextRequest, NextResponse } from 'next/server'
import { runReminders } from '@/lib/consultation/service'
import { errorResponse, secretMatches } from '@/lib/consultation/http'

export const dynamic = 'force-dynamic'

// Call every 15 minutes with header: Authorization: Bearer <CRON_SECRET>
// (Vercel Cron sends this header automatically when CRON_SECRET is set.)
export async function GET(request: NextRequest) {
  const auth = request.headers.get('authorization') || ''
  if (!secretMatches(auth.replace(/^Bearer\s+/i, ''), process.env.CRON_SECRET)) {
    return NextResponse.json({ error: 'Not allowed' }, { status: 401 })
  }
  try {
    return NextResponse.json(await runReminders())
  } catch (error) {
    return errorResponse(error)
  }
}
