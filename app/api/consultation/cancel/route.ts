import { NextRequest, NextResponse } from 'next/server'
import { cancelBooking } from '@/lib/consultation/service'
import { errorResponse } from '@/lib/consultation/http'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}))
    return NextResponse.json(await cancelBooking(String(body.t || '')))
  } catch (error) {
    return errorResponse(error)
  }
}
