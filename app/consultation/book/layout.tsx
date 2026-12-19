import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Book your nutritionist consultation | Fiberise Fit',
  robots: { index: false, follow: false },
}

export default function ConsultationLayout({ children }: { children: React.ReactNode }) {
  return children
}
