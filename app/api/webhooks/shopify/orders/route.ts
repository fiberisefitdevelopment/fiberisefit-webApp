import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { logCampaignEvent } from '@/lib/campaigns'
import { sendOpenAiOrderCreated } from '@/lib/openai-conversions'
import { processShopifyOrder } from '@/lib/consultation/service'
import { fetchOrder } from '@/lib/consultation/shopify-orders'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const hmacHeader = request.headers.get('x-shopify-hmac-sha256')
    const secret = process.env.SHOPIFY_WEBHOOK_SECRET

    const rawBody = await request.text()
    let signatureVerified = false

    // 1. Signature Verification
    if (secret && hmacHeader) {
      const generatedHmac = crypto
        .createHmac('sha256', secret)
        .update(rawBody, 'utf8')
        .digest('base64')

      if (generatedHmac !== hmacHeader) {
        console.error('❌ [Shopify Webhook] HMAC signature mismatch!')
        return NextResponse.json({ error: 'HMAC verification failed' }, { status: 401 })
      }
      signatureVerified = true
    } else {
      console.warn('⚠️ [Shopify Webhook] Webhook secret or HMAC header missing. Verification bypassed.')
    }

    // 2. Parse Order details
    const order = JSON.parse(rawBody)
    const orderId = order.id
    const noteAttributes = order.note_attributes || []
    const subtotalPrice = order.subtotal_price || '0'

    console.log(`📦 [Shopify Webhook] Processing order ${orderId}, subtotal: ₹${subtotalPrice}`)

    // Find the campaign_slug note attribute
    const campaignAttr = noteAttributes.find(
      (attr: { name: string; value: string }) => attr.name === 'campaign_slug'
    )
    const campaignSlug = campaignAttr?.value

    if (campaignSlug) {
      console.log(`🎉 [Shopify Webhook] Campaign attribute found: "${campaignSlug}" for order ${orderId}`)
      
      // 3. Log the successful order and revenue
      await logCampaignEvent(campaignSlug, 'order_success', {
        orderId: String(orderId),
        revenue: parseFloat(subtotalPrice),
      })
    } else {
      console.log(`ℹ️ [Shopify Webhook] No campaign attribute associated with order ${orderId}`)
    }

    try {
      await sendOpenAiOrderCreated(order)
    } catch (conversionError) {
      console.error('❌ [OpenAI Ads] Failed to send order_created:', conversionError)
    }

    // Nutritionist consultation: only for orders Shopify has signed, so a forged
    // request cannot trigger WhatsApp messages.
    if (signatureVerified) {
      try {
        const topic = request.headers.get('x-shopify-topic') || ''
        // Fulfillment webhooks (delivery updates) send the fulfillment, not the order.
        const fullOrder = topic.startsWith('fulfillments/') && order.order_id ? await fetchOrder(order.order_id) : order
        if (fullOrder) await processShopifyOrder(fullOrder, topic)
      } catch (consultError) {
        console.error('❌ [Consultation] Failed to process order:', consultError)
      }
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('❌ [Shopify Webhook] Error processing Shopify webhook:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    )
  }
}
