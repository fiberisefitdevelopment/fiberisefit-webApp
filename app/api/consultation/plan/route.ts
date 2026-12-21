import { NextRequest, NextResponse } from 'next/server'
import { getPlans } from '@/lib/consultation/service'
import { errorResponse } from '@/lib/consultation/http'

export const dynamic = 'force-dynamic'

/** The diet plans the nutritionist has shared with this customer. ?t=<booking token> */
export async function GET(request: NextRequest) {
  try {
    const view = await getPlans(request.nextUrl.searchParams.get('t') || '')
    return NextResponse.json(view, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    return errorResponse(error)
  }
}
