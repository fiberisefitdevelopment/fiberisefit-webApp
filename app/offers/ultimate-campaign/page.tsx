import { redirect } from 'next/navigation'
import { ULTIMATE_CAMPAIGN_SLUG } from '@/lib/cms-campaign-page'

export const dynamic = 'force-dynamic'

export default function UltimateCampaignAliasPage() {
  redirect(`/offers/c/${ULTIMATE_CAMPAIGN_SLUG}`)
}
