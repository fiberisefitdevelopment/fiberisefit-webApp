'use client'

import Link from 'next/link'

interface AccountBreadcrumbProps {
  items: { label: string; href?: string }[]
}

export function AccountBreadcrumb({ items }: AccountBreadcrumbProps) {
  return (
    <nav className="mb-8 text-[11px] uppercase tracking-[0.18em] text-[#8A8A8A]" aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((item, i) => (
          <li key={i} className="flex items-center gap-2">
            {i > 0 && <span className="text-[#C9C4B8]">/</span>}
            {item.href ? (
              <Link href={item.href} className="transition-colors hover:text-[#4E624C]">
                {item.label}
              </Link>
            ) : (
              <span className="text-[#4E624C]">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
