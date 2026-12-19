import { SHOPIFY_CONFIG } from '@/lib/shopify/config'
import { shopifyAdminFetch } from '@/lib/shopify/admin-client'

// Shopify Admin helpers for the order / consultation messages.

async function shopifyRest(path: string) {
  const token = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN
  if (!token) throw new Error('SHOPIFY_ADMIN_ACCESS_TOKEN is not configured')
  const response = await fetch(
    `https://${SHOPIFY_CONFIG.shopDomain}/admin/api/${SHOPIFY_CONFIG.apiVersion}${path}`,
    { headers: { 'X-Shopify-Access-Token': token }, cache: 'no-store' }
  )
  if (!response.ok) throw new Error(`Shopify ${response.status}: ${await response.text()}`)
  return response.json()
}

/** Order in the same shape as the order webhook. Accepts an order ID or a name like "#1234". */
export async function fetchOrder(ref: string | number) {
  const value = String(ref).trim()
  if (/^\d{10,}$/.test(value)) {
    const body = await shopifyRest(`/orders/${value}.json`)
    return body.order || null
  }
  const names = value.startsWith('#') ? [value, value.slice(1)] : [`#${value}`, value]
  for (const name of names) {
    const body = await shopifyRest(`/orders.json?status=any&limit=1&name=${encodeURIComponent(name)}`)
    if (body.orders?.length) return body.orders[0]
  }
  return null
}

export async function addOrderTags(orderId: string, tags: string[]) {
  const result = await shopifyAdminFetch<{ tagsAdd: { userErrors: { message: string }[] } }>({
    query: `mutation addTags($id: ID!, $tags: [String!]!) { tagsAdd(id: $id, tags: $tags) { userErrors { message } } }`,
    variables: { id: `gid://shopify/Order/${orderId}`, tags },
  })
  const errors = result.tagsAdd?.userErrors || []
  if (errors.length) throw new Error(errors.map((e) => e.message).join(', '))
}
