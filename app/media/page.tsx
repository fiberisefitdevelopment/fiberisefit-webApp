import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { LAUNCH_PHOTO, MEDIA_ARTICLES } from '@/lib/media-coverage'

export const metadata: Metadata = {
  title: 'In the Media | Fiberise Fit',
  description:
    'News coverage of Fiberise Fit and FYBER, including the March 2026 launch reported by Business Standard, Outlook Business, ET Now, Republic World, ABP Live, Zee Business, The Tribune, Mid-Day, and Indian Retailer.',
}

const featured = MEDIA_ARTICLES.find((article) => article.outlet === 'Business Standard') ?? MEDIA_ARTICLES[0]
const rest = MEDIA_ARTICLES.filter((article) => article !== featured)

export default function MediaPage() {
  return (
    <div className="min-h-screen bg-[#F6F3EC] pt-[5.5rem] font-sans text-[#122232]">
      <section className="border-b border-[#C4A574]/30">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#187254]">Media</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
            Fiberise Fit in the news
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#122232]/70">
            Published coverage of FYBER’s launch. Each card links to the original article.
          </p>
          <ul className="mt-8 flex flex-wrap gap-2">
            {MEDIA_ARTICLES.map((article) => (
              <li key={article.outlet}>
                <a
                  href={article.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex rounded-full border border-[#C4A574]/50 bg-white px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#122232] transition-colors hover:border-[#187254] hover:text-[#187254]"
                >
                  {article.outlet}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <a
          href={featured.href}
          target="_blank"
          rel="noopener noreferrer"
          className="group grid overflow-hidden rounded-2xl border border-[#187254]/12 bg-white shadow-[0_8px_24px_rgba(24,114,84,0.06)] lg:grid-cols-[1.15fr_0.85fr]"
        >
          <div className="relative aspect-[16/10] bg-[#122232] lg:aspect-auto lg:min-h-[420px]">
            <Image
              src={LAUNCH_PHOTO.src}
              alt={LAUNCH_PHOTO.alt}
              fill
              priority
              className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
              sizes="(min-width: 1024px) 56vw, 100vw"
            />
          </div>
          <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C4A574]">
              {featured.outlet} · {featured.date}
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">{featured.title}</h2>
            <p className="mt-4 text-sm leading-relaxed text-[#122232]/70 sm:text-base">{featured.summary}</p>
            <blockquote className="mt-6 border-l-2 border-[#C4A574] pl-4 text-sm leading-relaxed text-[#122232]/80">
              “The response to FYBER has been extraordinary and validates our belief that consumers are
              actively looking for safer and more scientific approaches to weight management.”
              <footer className="mt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#122232]/50">
                Professor Diwakar Vaish, Founder, in the launch coverage
              </footer>
            </blockquote>
            <span className="mt-6 inline-flex w-fit items-center rounded-full bg-[#122232] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E8D5A8]">
              Read on {featured.outlet}
            </span>
          </div>
        </a>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((article) => (
            <a
              key={article.href}
              href={article.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#187254]/12 bg-white shadow-[0_8px_24px_rgba(24,114,84,0.06)]"
            >
              <div className="relative aspect-[16/10] bg-[#122232]">
                <Image
                  src={article.image}
                  alt={article.imageAlt}
                  fill
                  className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#187254]">
                  {article.outlet}
                  <span className="text-[#122232]/35"> · {article.date}</span>
                </p>
                <h2 className="mt-2 text-lg font-semibold leading-snug tracking-tight">{article.title}</h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-[#122232]/65">{article.summary}</p>
                <span className="mt-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#122232] group-hover:text-[#187254]">
                  Read article
                </span>
              </div>
            </a>
          ))}
        </div>

        <p className="mt-10 text-center text-xs leading-relaxed text-[#122232]/45">
          Headlines and photographs are from the publications linked above. Fiberise Fit does not republish the full articles.
        </p>
        <div className="mt-6 text-center">
          <Link
            href="/blogs"
            className="text-sm font-semibold uppercase tracking-[0.12em] text-[#187254] hover:text-[#122232]"
          >
            Wellness Journal
          </Link>
        </div>
      </section>
    </div>
  )
}
