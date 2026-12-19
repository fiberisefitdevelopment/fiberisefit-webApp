import { NextRequest, NextResponse } from 'next/server'
import { bookSlot } from '@/lib/consultation/service'
import { errorResponse } from '@/lib/consultation/http'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}))
    const result = await bookSlot(String(body.t || ''), {
      start: Number(body.start),
      language: body.language,
      callPhone: body.callPhone ? String(body.callPhone) : undefined,
      intake: body.intake,
    })
    return NextResponse.json(result)
  } catch (error) {
    return errorResponse(error)
  }
}
