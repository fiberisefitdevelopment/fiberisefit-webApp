export type MediaArticle = {
  outlet: string
  date: string
  title: string
  summary: string
  href: string
  image: string
  imageAlt: string
}

export const LAUNCH_PHOTO = {
  src: '/media/fyber-launch.jpg',
  alt: 'Fiberise Fit leadership and investors at the FYBER launch, the photograph carried with the coverage.',
}

export const MEDIA_ARTICLES: MediaArticle[] = [
  {
    outlet: 'PRLog',
    date: '11 July 2026',
    title: 'Fiberise Fit introduces FYBER for sustainable weight management and gut health',
    summary:
      'A later release describes FYBER as a daily weight-management supplement built around fullness, digestion, and metabolic support, including soluble fibre, prebiotics, probiotics, L-Carnitine L-Tartrate, and L-Tyrosine.',
    href: 'https://www.prlog.org/13157748-fiberise-fit-introduces-fyber-to-support-sustainable-weight-management-through-gut-health.html',
    image: '/catalog/transformation-pack-desktop.webp',
    imageAlt: 'FYBER Transformation Pack',
  },
  {
    outlet: 'Zee Business',
    date: '17 March 2026',
    title: 'Fiberise’s FYBER sells out on launch day, crosses Rs 1 crore mark',
    summary:
      'Zee Business reported that FYBER’s opening stock, worth more than ₹1 crore, sold through within hours, and described the product as a satiety-led alternative to stimulant-based weight products.',
    href: 'https://www.zeebiz.com/branded/report-fiberise-s-fyber-sells-out-on-launch-day-crosses-rs-1-crore-mark-392111',
    image: LAUNCH_PHOTO.src,
    imageAlt: LAUNCH_PHOTO.alt,
  },
  {
    outlet: 'Indian Retailer',
    date: '17 March 2026',
    title: 'FYBER by Fiberise Fit records Rs 1 crore sales hours after market launch',
    summary:
      'Indian Retailer covered the debut as a sign of demand for functional nutrition, noting LEAN-X and the role of clinicians associated with AIIMS New Delhi in the formulation.',
    href: 'https://indianretailer.com/news/fyber-fiberise-fit-records-rs-1-cr-sales-hours-after-market-launch',
    image: LAUNCH_PHOTO.src,
    imageAlt: LAUNCH_PHOTO.alt,
  },
  {
    outlet: 'ET Now',
    date: '16 March 2026',
    title: 'Fiberise’s FYBER sells out on launch day, crosses ₹1 crore mark',
    summary:
      'ET Now’s Bizz Impact desk carried the launch, including founder Professor Diwakar Vaish on building a category where functional nutrition is part of everyday life.',
    href: 'https://www.etnownews.com/bizz-impact/fiberises-fyber-sells-out-on-launch-day-crosses-1-crore-mark-article-153844999',
    image: LAUNCH_PHOTO.src,
    imageAlt: LAUNCH_PHOTO.alt,
  },
  {
    outlet: 'Republic World',
    date: '16 March 2026',
    title: 'Fiberise’s FYBER sells out on launch day, crosses ₹1 crore mark',
    summary:
      'Republic World reported the same opening-day sell-out and outlined FYBER’s focus on fullness signals rather than artificial appetite suppression.',
    href: 'https://www.republicworld.com/initiatives/fiberises-fyber-sells-out-on-launch-day-crosses-1-crore-mark',
    image: LAUNCH_PHOTO.src,
    imageAlt: LAUNCH_PHOTO.alt,
  },
  {
    outlet: 'ABP Live',
    date: '16 March 2026',
    title: 'Fiberise’s FYBER sells out on launch day, crosses ₹1 crore mark',
    summary:
      'ABP Live published the launch with the team photograph, describing LEAN-X as Fiberise Fit’s patent-applied ingredient system for sustainable weight management.',
    href: 'https://news.abplive.com/brand-wire/fiberise-s-fyber-sells-out-on-launch-day-crosses-1-crore-mark-1831511',
    image: LAUNCH_PHOTO.src,
    imageAlt: LAUNCH_PHOTO.alt,
  },
  {
    outlet: 'Outlook Business',
    date: '14 March 2026',
    title: 'Fiberise Fit reports ₹1 crore launch day for FYBER',
    summary:
      'Outlook Business Spotlight reported the sell-out and the company’s plan to follow FYBER with products in metabolic health, energy, sleep, gut health, and performance nutrition.',
    href: 'https://www.outlookbusiness.com/spotlight/fiberises-fyber-sells-out-on-launch-day-crosses-1-crore-mark',
    image: LAUNCH_PHOTO.src,
    imageAlt: LAUNCH_PHOTO.alt,
  },
  {
    outlet: 'Business Standard',
    date: '14 March 2026',
    title: 'Fiberise’s FYBER sells out on launch day, crosses Rs. 1 crore mark',
    summary:
      'Business Standard carried the ANI release from New Delhi: opening inventory worth more than ₹1 crore was gone within hours of FYBER going live.',
    href: 'https://www.business-standard.com/content/press-releases-ani/fiberise-s-fyber-sells-out-on-launch-day-crosses-rs-1-crore-mark-126031400548_1.html',
    image: LAUNCH_PHOTO.src,
    imageAlt: LAUNCH_PHOTO.alt,
  },
  {
    outlet: 'The Tribune',
    date: '14 March 2026',
    title: 'Fiberise’s FYBER sells out on launch day, crosses Rs. 1 crore mark',
    summary:
      'The Tribune ran the launch note, placing FYBER in the shift toward preventive healthcare and non-stimulant metabolic wellness.',
    href: 'https://www.tribuneindia.com/news/business/fiberises-fyber-sells-out-on-launch-day-crosses-rs-1-crore-mark/',
    image: LAUNCH_PHOTO.src,
    imageAlt: LAUNCH_PHOTO.alt,
  },
  {
    outlet: 'Mid-Day',
    date: '14 March 2026',
    title: 'Fiberise’s FYBER sells out on launch day, crosses 1 crore mark',
    summary:
      'Mid-Day published the launch in its Buzz section, with the opening-day sales figure and the satiety science behind FYBER.',
    href: 'https://www.mid-day.com/buzz/article/fiberises-fyber-sells-out-on-launch-day-crosses-one-crore-mark-9160',
    image: LAUNCH_PHOTO.src,
    imageAlt: LAUNCH_PHOTO.alt,
  },
]
