'use client'

import dynamic from 'next/dynamic'
import ProductFaqSection from '@/components/sections/ProductFaqSection'

const ReelsSection = dynamic(() => import('@/components/sections/ReelsSection'), { ssr: false })
const EnergyResetSection = dynamic(() => import('@/components/sections/EnergyResetSection'), { ssr: false })
const VideoSection = dynamic(() => import('@/components/sections/VideoSection'), { ssr: false })
const ProductReviewsSection = dynamic(() => import('@/components/sections/ProductReviewsSection'), { ssr: false })

type ProductPageLowerSectionsProps = {
  productSlug: string
  productTitle: string
}

export default function ProductPageLowerSections({
  productSlug,
  productTitle,
}: ProductPageLowerSectionsProps) {
  return (
    <>
      <ReelsSection
        className="bg-[#E8E4DC] pt-6 md:pt-8 lg:pt-10"
        edgeFromClassName="from-[#E8E4DC]"
      />
      <ProductReviewsSection productSlug={productSlug} productTitle={productTitle} />
      <EnergyResetSection />
      <VideoSection />
      <ProductFaqSection />
    </>
  )
}
