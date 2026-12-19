import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Your consultation feedback | Fiberise Fit',
  robots: { index: false, follow: false },
}

export default function FeedbackLayout({ children }: { children: React.ReactNode }) {
  return children
}
