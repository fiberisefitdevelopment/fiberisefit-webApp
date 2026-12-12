import ProductPage from '@/components/pages/ProductPage'
import type { Metadata } from 'next'
import {
  cmsCampaignPricing,
  fetchCampaignStorefrontProduct,
  getCmsCampaignPage,
} from '@/lib/cms-campaign-page'

export const dynamic = 'force-dynamic'

type PageProps = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  return {
    title: 'Campaign offer | Fiberise',
    robots: {
      index: false,
      follow: false,
      googleBot: { index: false, follow: false },
    },
    alternates: { canonical: `/offers/c/${slug}` },
  }
}

export default async function CmsCampaignOfferPage({ params }: PageProps) {
  const { slug } = await params
  const campaign = await getCmsCampaignPage(slug)
  if (!campaign || !campaign.live) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#F6F3EC] px-6 pt-28 text-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-[#122232]/50">Campaign</p>
          <h1 className="mt-2 text-2xl font-bold text-[#122232]">This offer is not live</h1>
          <p className="mt-2 text-sm text-[#122232]/60">Turn it on in WebControl → Campaigns, or check the URL.</p>
        </div>
      </div>
    )
  }

  const initialProduct = await fetchCampaignStorefrontProduct(campaign.productHandle)
  return (
    <ProductPage
      slug={campaign.productHandle}
      initialProduct={initialProduct}
      isIsolatedPurchasePage
      cmsPricing={cmsCampaignPricing(campaign)}
      campaignBadge={campaign.badge}
    />
  )
}
