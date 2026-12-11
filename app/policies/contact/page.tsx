import Link from 'next/link'
import type { Metadata } from 'next'
import WhatsAppIcon from '@/components/WhatsAppIcon'

const LOCAL_BUSINESS_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  name: 'Fiberise Fit',
  image: 'https://fiberisefit.com/_next/image?url=%2Ffiberisefit%20dark%20logo.png&w=1920&q=75',
  '@id': '',
  url: 'https://fiberisefit.com/policies/contact',
  telephone: '7070705026',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Pride Corporate Park, Building A-153, Sector 136',
    addressLocality: 'Noida',
    addressRegion: 'Uttar Pradesh',
    postalCode: '201304',
    addressCountry: 'IN',
  },
  sameAs: [
    'https://www.instagram.com/fiberisefit',
    'https://www.linkedin.com/company/fiberise-fit/',
  ],
}

export const metadata: Metadata = {
  title: 'Get in Touch with Fiberise Fit | Contact & Support',
  description:
    "Get in touch with Fiberise Fit for support, product information, shipping queries, and order assistance. We're here to help.",
}

export default function ContactPolicyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#eef1f4] to-slate-50 pt-28">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(LOCAL_BUSINESS_SCHEMA) }}
      />
      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Hero Section */}
        <div className="text-white p-10 rounded-2xl shadow-2xl mb-7" style={{ backgroundColor: '#102333' }}>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Contact us</h1>
          <p className="text-gray-300">Last updated on Oct 30th 2025</p>
        </div>

        {/* Introduction */}
        <div className="bg-white rounded-2xl p-7 mb-6 border border-gray-200 shadow-lg shadow-black/5">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-medium mb-3" style={{ backgroundColor: 'rgba(16, 35, 51, 0.12)', color: '#102333' }}>
            Contact Information
          </span>
          <p className="text-gray-800 leading-relaxed mb-6">You may contact us using the information below:</p>
          <ul className="list-none space-y-3 text-gray-800">
            <li><strong>Merchant Legal entity name:</strong> FIBERISE FIT PRIVATE LIMITED</li>
            <li><strong>Registered Address:</strong> Pride Corporate Park, Building A-153, Sector 136, Noida, Uttar Pradesh – 201304</li>
            <li><strong>Telephone No:</strong> 7070705026</li>
            <li>
              <strong>WhatsApp:</strong>{' '}
              <a
                href="https://wa.me/918679036275"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 align-middle text-gray-800 hover:opacity-80 transition-opacity"
                aria-label="Chat on WhatsApp at 8679036275"
              >
                <WhatsAppIcon className="h-6 w-6 shrink-0" size={24} />
                <span className="text-[#128C7E] font-medium underline-offset-2 hover:underline">
                  8679036275
                </span>
              </a>
            </li>
            <li><strong>E-Mail ID:</strong> support@fiberisefit.com</li>
          </ul>
        </div>

        {/* Disclaimer */}
        <div className="rounded-2xl p-6 mb-7 border" style={{ background: 'linear-gradient(to bottom right, #f8fafc, rgba(16, 35, 51, 0.06))', borderColor: 'rgba(16, 35, 51, 0.2)' }}>
          <p className="text-sm text-gray-600 leading-relaxed mb-4">
            Disclaimer: The above content is created at FIBERISE FIT PRIVATE LIMITED&apos;s sole discretion. Razorpay shall not be liable for any content provided here and shall not be responsible for any claims and liability that may arise due to merchant&apos;s non-adherence to it.
          </p>
          <Link href="/contact-us?from=nav" className="font-medium underline" style={{ color: '#102333' }}>
            Go to Contact page →
          </Link>
        </div>

        <footer className="mt-7 py-6 rounded-2xl text-center text-sm text-gray-300" style={{ backgroundColor: '#102333' }}>
          © FIBERISE FIT PRIVATE LIMITED — All rights reserved
        </footer>
      </div>
    </div>
  )
}
