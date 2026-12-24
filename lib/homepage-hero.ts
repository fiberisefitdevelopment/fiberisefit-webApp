const DESKTOP_PACK_CTA =
  'md:bottom-[20%] md:left-[32%] md:right-auto md:translate-x-0' as const

/** Festive banners: the artwork has no empty space for the fixed header
 *  (84px on desktop), so it is drawn below it; the whole banner is the link. */
const FESTIVE_IMAGE = 'md:pt-[84px] md:object-cover md:object-center' as const

export const HERO_SLIDES = [
  {
    key: 'christmas-sleigh',
    productSearch: 'transformation pack',
    slug: 'special-offer',
    desktopImage: '/banners/christmas-sleigh-desktop.webp',
    mobileImage: '/banners/christmas-sleigh-mobile.webp',
    alt: 'Best Christmas gift for weight management. 40% off on all packs',
    btnClass: 'bg-[#8B0D0D] text-white hover:bg-[#6f0a0a] focus:ring-[#8B0D0D]',
    btnText: 'Shop now',
    hideCta: true,
    ctaHref: '/special-offer',
    desktopImageClass: FESTIVE_IMAGE,
  },
  {
    key: 'christmas-gifts',
    productSearch: 'transformation pack',
    slug: 'special-offer',
    desktopImage: '/banners/christmas-gifts-desktop.webp',
    mobileImage: '/banners/christmas-gifts-mobile.webp',
    alt: 'Best Christmas gift for weight management. 40% off on all packs',
    btnClass: 'bg-[#8B0D0D] text-white hover:bg-[#6f0a0a] focus:ring-[#8B0D0D]',
    btnText: 'Shop now',
    hideCta: true,
    ctaHref: '/special-offer',
    desktopImageClass: FESTIVE_IMAGE,
  },
  {
    key: 'lean-era',
    productSearch: 'transformation pack',
    slug: 'transformation-pack',
    desktopImage:
      'https://cdn.shopify.com/s/files/1/0959/3680/7187/files/Frame_8_1.png?v=1796995412',
    mobileImage:
      'https://cdn.shopify.com/s/files/1/0959/3680/7187/files/iPhone_18_Pro_Max_-_3.png?v=1796995412',
    alt: 'Your lean era starts here. Get up to 30% off FYBER',
    btnClass: 'bg-[#2b5844] text-white hover:bg-[#1f4031] focus:ring-[#2b5844]',
    btnText: 'Order now',
    hideCta: false,
    hideCtaOnDesktop: true,
  },
  {
    key: 'cravings',
    productSearch: 'ultimate pack',
    slug: 'ultimate-pack',
    desktopImage:
      'https://cdn.shopify.com/s/files/1/0959/3680/7187/files/Frame_5-2.png?v=1796995412',
    mobileImage:
      'https://cdn.shopify.com/s/files/1/0959/3680/7187/files/iPhone_18_Pro_Max_-_1.png?v=1796995412',
    alt: 'Your cravings, your control. Try FYBER now',
    btnClass: 'bg-[#2b5844] text-white hover:bg-[#1f4031] focus:ring-[#2b5844]',
    btnText: 'Order now',
    hideCta: false,
    hideCtaOnDesktop: true,
  },
  {
    key: 'ultimate-frame-11',
    productSearch: 'ultimate pack',
    slug: 'ultimate-pack',
    desktopImage:
      'https://cdn.shopify.com/s/files/1/0959/3680/7187/files/Frame_11_1.png?v=1797020608',
    mobileImage:
      'https://cdn.shopify.com/s/files/1/0959/3680/7187/files/Ultimate_Fitness_Pack_with_Lyte_Band_1_1.png?v=1796997591',
    alt: 'FYBER Ultimate Pack. 90 sachets plus LYTE Fit Band',
    btnClass: 'bg-[#2b5844] text-white hover:bg-[#1f4031] focus:ring-[#2b5844]',
    btnText: 'Order now',
    hideCta: false,
    hideOnMobile: true,
    ctaHref: '/products/ultimate-pack',
    desktopImageClass: 'md:object-top md:translate-y-10',
    desktopCtaClass: DESKTOP_PACK_CTA,
  },
  {
    key: 'ultimate-offer',
    productSearch: 'elite pack',
    slug: 'elite-pack',
    desktopImage:
      'https://cdn.shopify.com/s/files/1/0959/3680/7187/files/Frame_6.png?v=1796995411',
    mobileImage:
      'https://cdn.shopify.com/s/files/1/0959/3680/7187/files/iPhone_18_Pro_Max_-_2.png?v=1796995412',
    alt: 'FYBER Elite Pack. 120 sachets for long-term results',
    btnClass: 'bg-[#162033] text-white hover:bg-[#10182a] focus:ring-[#162033]',
    btnText: 'Order now',
    hideCta: false,
    desktopCtaClass: DESKTOP_PACK_CTA,
  },
  {
    key: 'lyte-band',
    productSearch: 'ultimate pack',
    slug: 'ultimate-pack',
    desktopImage:
      'https://cdn.shopify.com/s/files/1/0959/3680/7187/files/Frame_6.png?v=1796995411',
    mobileImage:
      'https://cdn.shopify.com/s/files/1/0959/3680/7187/files/Ultimate_Fitness_Pack_with_Lyte_Band_1_1.png?v=1796997591',
    alt: 'Free with Ultimate Pack. 90 sachets plus free Lyte Band',
    btnClass: 'bg-[#2b5844] text-white hover:bg-[#1f4031] focus:ring-[#2b5844]',
    btnText: 'Order now',
    hideCta: false,
    hideOnDesktop: true,
  },
] as const

export type HeroSlide = (typeof HERO_SLIDES)[number]
