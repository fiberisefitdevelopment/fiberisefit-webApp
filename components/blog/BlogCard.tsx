import Image from 'next/image'
import Link from 'next/link'
import { Article } from '@/lib/shopify/blog'

export default function BlogCard({ article, priority = false }: { article: Article; priority?: boolean }) {
  const date = new Date(article.publishedAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  // Strip HTML from excerpt safely
  const excerpt = article.excerptHtml 
    ? article.excerptHtml.replace(/<[^>]+>/g, '') 
    : 'Read the full article to learn more.'

  return (
    <Link href={`/blogs/${article.handle}`} className="group flex h-full flex-col font-sans">
      <div className="relative mb-4 aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#E8E4DC]">
        {article.image ? (
          <Image
            src={article.image.url}
            alt={article.image.altText || article.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            priority={priority}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-[#122232]/40">
            No Image
          </div>
        )}
      </div>

      <div className="flex flex-col flex-grow">
        <div className="mb-2 flex items-center gap-2 text-[11px] font-medium tracking-wide text-[#122232]/50">
          {article.tags?.[0] && (
            <>
              <span className="font-semibold uppercase text-[#187254]">{article.tags[0]}</span>
              <span className="h-1 w-1 rounded-full bg-[#122232]/20" />
            </>
          )}
          <span>{date}</span>
        </div>

        <h3 className="mb-3 text-lg font-semibold leading-snug tracking-tight text-[#122232] transition-colors group-hover:text-[#187254] md:text-xl">
          {article.title}
        </h3>

        <p className="mt-auto mb-4 line-clamp-3 text-sm leading-relaxed text-[#122232]/70">
          {excerpt}
        </p>
      </div>
    </Link>
  )
}
