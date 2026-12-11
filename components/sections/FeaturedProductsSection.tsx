import FeaturedProductsGrid from '@/components/sections/FeaturedProductsGrid.client'
import { getHomepageProducts } from '@/lib/get-homepage-products'
import type { StorefrontProduct } from '@/lib/shopify/fetch-products'

type FeaturedProductsSectionProps = {
  products?: StorefrontProduct[]
}

export default async function FeaturedProductsSection(props: FeaturedProductsSectionProps = {}) {
  let list = props.products
  if (!list) {
    const { featured } = await getHomepageProducts()
    list = featured
  }

  return (
    <section id="products" className="bg-white pt-6 pb-8 md:pt-8 md:pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-5 md:mb-6">
          <p className="text-[11px] md:text-xs font-semibold tracking-[0.28em] uppercase text-[#1a1a1a]/45 mb-2">
            Science-Backed Natural Weight Management Supplement
          </p>
          <h2 className="mb-1.5 text-[1.85rem] font-semibold leading-[1.15] text-[#122232] md:text-4xl">
            <span className="block">Control Appetite.</span>
            <span className="block font-serif italic font-medium text-[#b8860b]">Refine Weight</span>
          </h2>
          <p className="mx-auto max-w-[18.5rem] text-sm font-normal text-[#122232]/55 md:max-w-xl md:text-base">
            A science-driven approach to feeling full, lighter, and in control.
          </p>
        </div>

        <FeaturedProductsGrid products={list} />
      </div>
    </section>
  )
}
