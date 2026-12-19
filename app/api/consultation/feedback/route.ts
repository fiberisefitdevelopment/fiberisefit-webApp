import { NextRequest, NextResponse } from 'next/server'
import { getFeedbackTarget, submitFeedback } from '@/lib/consultation/service'
import { errorResponse } from '@/lib/consultation/http'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const view = await getFeedbackTarget(request.nextUrl.searchParams.get('t') || '')
    return NextResponse.json(view, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    return errorResponse(error)
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}))
    return NextResponse.json(await submitFeedback(String(body.t || ''), body))
  } catch (error) {
    return errorResponse(error)
  }
}
