export const HERO_SLIDES = [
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
    btnText: 'Try FYBER now',
    hideCta: true,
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
    btnText: 'Try FYBER now',
    hideCta: true,
  },
  {
    key: 'ultimate-offer',
    productSearch: 'ultimate pack',
    slug: 'ultimate-pack',
    desktopImage:
      'https://cdn.shopify.com/s/files/1/0959/3680/7187/files/Frame_6.png?v=1796995411',
    mobileImage:
      'https://cdn.shopify.com/s/files/1/0959/3680/7187/files/iPhone_18_Pro_Max_-_2.png?v=1796995412',
    alt: 'Get 30% off Ultimate Pack. 90 sachets plus free Lyte Band',
    btnClass: 'bg-[#2b5844] text-white hover:bg-[#1f4031] focus:ring-[#2b5844]',
    btnText: 'Try FYBER now',
    hideCta: true,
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
    btnText: 'Try FYBER now',
    hideCta: true,
    hideOnDesktop: true,
  },
] as const

export type HeroSlide = (typeof HERO_SLIDES)[number]
