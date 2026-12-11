'use client'

import dynamic from 'next/dynamic'
import ProductFaqSection from '@/components/sections/ProductFaqSection'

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
      <ProductReviewsSection productSlug={productSlug} productTitle={productTitle} />
      <EnergyResetSection />
      <VideoSection />
      <ProductFaqSection />
    </>
  )
}
