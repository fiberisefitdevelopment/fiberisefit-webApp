import type { Metadata } from 'next'
import { getBlogArticles } from '@/lib/shopify/blog'
import BlogCard from '@/components/blog/BlogCard'

export const metadata: Metadata = {
  title: 'Insights & Wellness Journal | Fiberise Fit',
  description: 'Explore the latest research, wellness tips, and dietary insights from the Fiberise expert scientific team.',
}

export const revalidate = 3600

export default async function BlogsIndexPage() {
  const { articles } = await getBlogArticles(24)

  return (
    <div className="w-full bg-[#F6F3EC] pt-24 pb-20 font-sans md:pt-32 md:pb-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 max-w-3xl md:mb-16">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C4A574]">Journal</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#122232] md:text-4xl">
            Wellness Journal
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#122232]/70 md:text-base">
            Insights on science-backed nutrition, metabolic health, and elevating your everyday routine.
          </p>
        </div>

        {articles.length > 0 ? (
          <div className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 md:gap-y-14 lg:grid-cols-3">
            {articles.map((article, index) => (
              <BlogCard key={article.id} article={article} priority={index <= 2} />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center">
            <p className="text-sm text-[#122232]/55">No articles found right now. Check back soon!</p>
          </div>
        )}
      </div>
    </div>
  )
}
