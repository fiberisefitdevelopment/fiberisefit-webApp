const FYBER_BENEFITS_MOBILE =
  'https://cdn.shopify.com/s/files/1/0959/3680/7187/files/Frame_21.png?v=1796981319'
const FYBER_BENEFITS_DESKTOP =
  'https://cdn.shopify.com/s/files/1/0959/3680/7187/files/Firefly_creative_upsampler_v1.jpg?v=1796976992'

const HOW_TO_USE_MOBILE =
  'https://cdn.shopify.com/s/files/1/0959/3680/7187/files/Frame_16.png?v=1796980696'
const HOW_TO_USE_DESKTOP =
  'https://cdn.shopify.com/s/files/1/0959/3680/7187/files/Frame_20.png?v=1796980797'

const FYBER_VS_OTHERS_MOBILE =
  'https://cdn.shopify.com/s/files/1/0959/3680/7187/files/Frame_15-2.png?v=1796973726'
const FYBER_VS_OTHERS_DESKTOP =
  'https://cdn.shopify.com/s/files/1/0959/3680/7187/files/Fyber_vs_Others-2.png?v=1796973726'

export default function OfferBenefitsSection() {
  return (
    <div className="bg-[#E8E4DC]">
      <section className="w-full bg-[#F6EFE4]" aria-labelledby="offer-benefits-heading">
        <h2 id="offer-benefits-heading" className="sr-only">
          Benefits
        </h2>
        <picture>
          <source media="(max-width: 767px)" srcSet={FYBER_BENEFITS_MOBILE} />
          <source media="(min-width: 768px)" srcSet={FYBER_BENEFITS_DESKTOP} />
          <img
            src={FYBER_BENEFITS_DESKTOP}
            alt="FYBER benefits: fat metabolism support, natural portion control, safe for daily use, and craving control."
            width={3478}
            height={1531}
            sizes="100vw"
            className="mx-auto block h-auto w-full object-contain object-center"
            decoding="async"
            draggable={false}
          />
        </picture>
        <picture>
          <source
            media="(max-width: 767px)"
            srcSet="/banners/benefits-mobile.webp"
            type="image/webp"
            width={941}
            height={1672}
          />
          <source
            media="(min-width: 768px)"
            srcSet="/banners/benefits-desktop.webp"
            type="image/webp"
            width={2172}
            height={724}
          />
          <img
            src="/banners/benefits-desktop.webp"
            alt="FYBER science-backed natural weight management supplement. Control appetite, refine weight. 19 kcal, 9 g fiber, 0 g sugar, 0 g fat."
            width={2172}
            height={724}
            sizes="100vw"
            className="mx-auto block h-auto w-full max-w-[2172px] object-contain object-center"
            decoding="async"
            draggable={false}
          />
        </picture>
      </section>

      <section
        id="how-to-use-fyber"
        className="relative w-full scroll-mt-28 bg-[#F4EDE3] py-0"
        aria-labelledby="offer-howto-heading"
      >
        <h2 id="offer-howto-heading" className="sr-only">
          How to Use FYBER
        </h2>
        <picture>
          <source
            media="(max-width: 767px)"
            srcSet={HOW_TO_USE_MOBILE}
            width={1080}
            height={1920}
          />
          <source
            media="(min-width: 768px)"
            srcSet={HOW_TO_USE_DESKTOP}
            width={1671}
            height={815}
          />
          <img
            src={HOW_TO_USE_DESKTOP}
            alt="How to use FYBER: mix one sachet in water, wait 60 minutes before meals, and repeat 1–2 times daily."
            width={1671}
            height={815}
            sizes="100vw"
            className="mx-auto block h-auto w-full max-w-[1671px] object-contain object-center"
            decoding="async"
            draggable={false}
          />
        </picture>
      </section>

      <section
        className="relative -mt-px w-full bg-[#E8E4DC] py-0"
        aria-labelledby="offer-difference-heading"
      >
        <h2 id="offer-difference-heading" className="sr-only">
          Why FYBER is better
        </h2>
        <picture>
          <source
            media="(max-width: 767px)"
            srcSet={FYBER_VS_OTHERS_MOBILE}
            width={1080}
            height={1920}
          />
          <source
            media="(min-width: 768px)"
            srcSet={FYBER_VS_OTHERS_DESKTOP}
            width={3542}
            height={1776}
          />
          <img
            src={FYBER_VS_OTHERS_DESKTOP}
            alt="Why FYBER is better compared with other fibre products: visible results in 60 minutes, immediate craving control, patented formulation, and focus on both weight loss and gut health."
            width={3542}
            height={1776}
            sizes="100vw"
            className="mx-auto block h-auto w-full max-w-[3542px] object-contain object-center"
            decoding="async"
            draggable={false}
          />
        </picture>
      </section>
    </div>
  )
}
