import { NextRequest, NextResponse } from 'next/server'
import { processShopifyOrder } from '@/lib/consultation/service'
import { errorResponse, secretMatches } from '@/lib/consultation/http'
import { fetchOrder } from '@/lib/consultation/shopify-orders'

export const dynamic = 'force-dynamic'

// Manual trigger for testing: runs one existing Shopify order through the
// consultation flow, exactly as the webhook would.
//
// curl -X POST https://<site>/api/consultation/process-order \
//   -H "x-consult-admin-secret: $CONSULT_ADMIN_SECRET" \
//   -H "Content-Type: application/json" -d '{"order":"#1234"}'
// Add "resend": true to send the WhatsApp invite again.

export async function POST(request: NextRequest) {
  if (!secretMatches(request.headers.get('x-consult-admin-secret'), process.env.CONSULT_ADMIN_SECRET)) {
    return NextResponse.json({ error: 'Not allowed' }, { status: 401 })
  }
  try {
    const body = await request.json().catch(() => ({}))
    const ref = String(body.order || '')
    if (!ref) return NextResponse.json({ error: 'Send {"order":"#1234"} or the Shopify order ID' }, { status: 400 })
    const order = await fetchOrder(ref)
    if (!order) return NextResponse.json({ error: `Order ${ref} not found in Shopify` }, { status: 404 })
    return NextResponse.json(
      await processShopifyOrder(order, String(body.topic || 'manual'), { resendInvite: body.resend === true })
    )
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('Shopify')) {
      return NextResponse.json({ error: error.message }, { status: 502 })
    }
    return errorResponse(error)
  }
}
