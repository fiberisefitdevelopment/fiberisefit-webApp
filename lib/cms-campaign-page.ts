import { adminDb, isAdminInitialized } from '@/lib/firebase/admin'
import { shopifyFetch, formatProduct } from '@/lib/shopify/client'
import { PRODUCT_BY_HANDLE_QUERY } from '@/lib/shopify/queries'
import { LINK_DISCOUNT_FALLBACK_HANDLE, type PdProductConfig } from '@/lib/hidden-products'

export const ULTIMATE_CAMPAIGN_SLUG = 'ultimate'

export type CmsCampaignPage = {
  slug: string
  live: boolean
  productHandle: string
  regularPrice: number
  salePrice: number
  discountCode: string
  badge: string
}

const FALLBACK: CmsCampaignPage = {
  slug: ULTIMATE_CAMPAIGN_SLUG,
  live: true,
  productHandle: 'ultimate-pack',
  regularPrice: 7999,
  salePrice: 5499,
  discountCode: '',
  badge: 'Exclusive campaign offer',
}

export async function getCmsCampaignPage(slug: string): Promise<CmsCampaignPage | null> {
  const normalized = (slug || '').toLowerCase().trim()
  if (!normalized) return null
  if (!isAdminInitialized() || !adminDb) {
    return normalized === ULTIMATE_CAMPAIGN_SLUG ? { ...FALLBACK } : null
  }
  try {
    const snap = await adminDb.collection('cms_campaign_pages').doc(normalized).get()
    if (!snap.exists) {
      return normalized === ULTIMATE_CAMPAIGN_SLUG ? { ...FALLBACK } : null
    }
    const data = snap.data() || {}
    return {
      slug: normalized,
      live: data.live !== false,
      productHandle: String(data.productHandle || FALLBACK.productHandle).toLowerCase().trim(),
      regularPrice: Number(data.regularPrice) || FALLBACK.regularPrice,
      salePrice: Number(data.salePrice) || FALLBACK.salePrice,
      discountCode: String(data.discountCode || '').trim().toUpperCase(),
      badge: String(data.badge || ''),
    }
  } catch (error) {
    console.error('Failed to load CMS campaign page', error)
    return normalized === ULTIMATE_CAMPAIGN_SLUG ? { ...FALLBACK } : null
  }
}

export async function fetchCampaignStorefrontProduct(handle: string) {
  try {
    const data = await shopifyFetch<{ product: any }>({
      query: PRODUCT_BY_HANDLE_QUERY,
      variables: { handle },
    })
    let shopifyProduct = data.product
    const fallbackHandle = LINK_DISCOUNT_FALLBACK_HANDLE[handle]
    if (!shopifyProduct && fallbackHandle) {
      const fallback = await shopifyFetch<{ product: any }>({
        query: PRODUCT_BY_HANDLE_QUERY,
        variables: { handle: fallbackHandle },
      })
      shopifyProduct = fallback.product
    }
    if (!shopifyProduct) return null
    const product = formatProduct(shopifyProduct)
    product.handle = handle
    product.slug = handle
    return product
  } catch (err) {
    console.error('SSR campaign product fetch error:', err)
    return null
  }
}

export function cmsCampaignPricing(page: CmsCampaignPage): PdProductConfig {
  const regular = page.regularPrice
  const sale = page.salePrice
  return {
    handle: page.productHandle,
    regularPrice: regular,
    salePrice: sale,
    discountCode: page.discountCode,
    discountPercent: regular > 0 && sale < regular ? Math.round((1 - sale / regular) * 100) : 0,
  }
}
