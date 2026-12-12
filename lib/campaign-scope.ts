/** Campaigns that must not follow the shopper onto homepage / normal PDPs. */
export const PAGE_SCOPED_CAMPAIGN_SLUGS = new Set(['june-transform'])
export const PAGE_SCOPED_DISCOUNT_CODES = new Set(['JUNE-TRANSFORM', 'june-transform'])

export function isPageScopedCampaign(slug?: string | null) {
  return Boolean(slug && PAGE_SCOPED_CAMPAIGN_SLUGS.has(slug.toLowerCase()))
}

export function isPageScopedDiscountCode(code?: string | null) {
  return Boolean(code && PAGE_SCOPED_DISCOUNT_CODES.has(code.trim()))
}

export function isJuneTransformCampaignPath(pathname?: string | null) {
  const path = (pathname || '').replace(/\/$/, '') || '/'
  return path === '/offers/june-transform' || path === '/offer/june-transform'
}

export function campaignIsLive(
  campaign:
    | {
        slug: string
        expiresAt: string
        applicableProducts: string[]
      }
    | null
    | undefined,
  productHandle?: string
) {
  if (!campaign) return false
  if (Date.now() >= new Date(campaign.expiresAt).getTime()) return false
  if (productHandle && !campaign.applicableProducts.includes(productHandle)) return false
  return true
}

/** Auto-apply a Shopify campaign code only on that campaign’s own page. */
export function shouldAutoApplyCampaign(
  campaign:
    | {
        slug: string
        expiresAt: string
        applicableProducts: string[]
      }
    | null
    | undefined,
  options: { productHandle?: string; onCampaignPage?: boolean } = {}
) {
  if (!campaign || !campaignIsLive(campaign, options.productHandle)) return false
  if (isPageScopedCampaign(campaign.slug) && !options.onCampaignPage) return false
  return true
}
