import type { MetadataRoute } from 'next'
import { getBlogArticles } from '@/lib/shopify/blog'

export const revalidate = 3600

const SITE = 'https://fiberisefit.com'

type Entry = MetadataRoute.Sitemap[number]

const FALLBACK_BLOG_HANDLES = [
  'ozempic-for-weight-loss-complete-beginner-s-guide',
  'best-weight-loss-supplements-for-women-in-india',
  'why-is-my-stomach-bloated-at-night-6-reasons-and-how-to-fix-it-before-bed',
  'fyber-weight-loss-without-dieting-exercise',
  '5-reasons-you-are-not-losing-weight',
  'top-10-metabolism-boosting-foods-for-diet',
]

/** Indexable pages. Campaign, account, and noindex URLs stay out. */
const STATIC_PAGES: Array<{ path: string; priority: number; changeFrequency: Entry['changeFrequency'] }> = [
  { path: '/', priority: 1, changeFrequency: 'weekly' },
  { path: '/science', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/media', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/blogs', priority: 0.9, changeFrequency: 'daily' },
  { path: '/contact-us', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/lyte', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/products/transformation-pack', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/products/ultimate-pack', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/products/elite-pack', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/lyte/privacy-policy', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/policies/terms', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/policies/privacy-policy', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/policies/shipping-delivery', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/policies/cancellation-refund', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/policies/medical-disclaimer', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/policies/contact', priority: 0.4, changeFrequency: 'yearly' },
  { path: '/manual/lyte.pdf', priority: 0.4, changeFrequency: 'yearly' },
]

function page(path: string, priority: number, changeFrequency: Entry['changeFrequency'], lastModified?: string | Date): Entry {
  return {
    url: path === '/' ? `${SITE}/` : `${SITE}${path}`,
    lastModified: lastModified ? new Date(lastModified) : new Date(),
    changeFrequency,
    priority,
  }
}

async function blogEntries(): Promise<Entry[]> {
  const seen = new Set<string>()
  const entries: Entry[] = []
  let after: string | undefined

  try {
    for (let pageIndex = 0; pageIndex < 20; pageIndex++) {
      const { articles, pageInfo } = await getBlogArticles(50, after)
      for (const article of articles) {
        const handle = article.handle?.trim()
        if (!handle || seen.has(handle)) continue
        seen.add(handle)
        entries.push(page(`/blogs/${handle}`, 0.8, 'monthly', article.publishedAt))
      }
      if (!pageInfo.hasNextPage || !pageInfo.endCursor) break
      after = pageInfo.endCursor
    }
  } catch (error) {
    console.error('Sitemap blog fetch failed, using the known article list:', error)
  }

  if (entries.length === 0) {
    return FALLBACK_BLOG_HANDLES.map((handle) => page(`/blogs/${handle}`, 0.8, 'monthly'))
  }

  return entries
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const blogs = await blogEntries()
  const pages = STATIC_PAGES.map((item) => page(item.path, item.priority, item.changeFrequency))
  return [...pages, ...blogs]
}
