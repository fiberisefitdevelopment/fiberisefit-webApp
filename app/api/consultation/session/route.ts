import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/consultation/service'
import { errorResponse } from '@/lib/consultation/http'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const session = await getSession(request.nextUrl.searchParams.get('t') || '')
    return NextResponse.json(session, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    return errorResponse(error)
  }
}
