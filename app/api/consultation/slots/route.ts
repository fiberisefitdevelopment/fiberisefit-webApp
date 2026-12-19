import { NextRequest, NextResponse } from 'next/server'
import { getSlots } from '@/lib/consultation/service'
import { errorResponse } from '@/lib/consultation/http'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams
    const slots = await getSlots(params.get('t') || '', params.get('date') || '')
    return NextResponse.json({ slots }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    return errorResponse(error)
  }
}
