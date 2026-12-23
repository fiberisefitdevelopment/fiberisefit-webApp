import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import { Montserrat, Playfair_Display } from 'next/font/google'
import './globals.css'
import SiteChrome from '@/components/SiteChrome'
import { AuthProvider } from '@/contexts/AuthContext'
import { LoginDialogProvider } from '@/contexts/LoginDialogContext'
import OpenAIPixel from "@/components/openAiPixel";
import GokwikCheckout from '@/components/GokwikCheckout'
const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || '907008275541276'

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-montserrat',
  display: 'swap',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  variable: '--font-serif',
  display: 'swap',
})

const SITE_URL = 'https://fiberisefit.com'
const OG_IMAGE = `${SITE_URL}/icons/I%20Mark%20-%20BC%2001.png`

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Fiberise Fit',
  description: 'Smart health ecosystem powered by AI & innovation.',
  authors: [{ name: 'Fiberise Fit' }],
  publisher: 'Fiberise Fit',
  verification: {
    google: '_611OG553fYDgD9ySG0n8u91QLMwxt2q9ZgaFr-TdEg',
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: '/icons/I Mark - BC 01.png',
  },
  openGraph: {
    title: 'Fiberise Fit',
    description: 'Smart health ecosystem powered by AI & innovation.',
    url: SITE_URL,
    siteName: 'Fiberise Fit',
    type: 'website',
    images: [{ url: OG_IMAGE, alt: 'Fiberise Fit' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Fiberise Fit',
    description: 'Smart health ecosystem powered by AI & innovation.',
    images: [OG_IMAGE],
  },
}



export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${montserrat.variable} ${playfair.variable}`} suppressHydrationWarning>
      <head>
        <link rel="alternate" hrefLang="en-in" href="https://fiberisefit.com" />
        {/* Third-party tracking: queue APIs initialized immediately; heavy external scripts load during idle without delaying LCP */}
        <script
          id="third-party-tracking"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'AW-17953867063');

              !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
              n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s);}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '${META_PIXEL_ID}');
              fbq('track', 'PageView');

              function loadTrackingBundles() {
                if (window.__trackingBundlesLoaded) return;
                window.__trackingBundlesLoaded = true;

                // Load GTM containers: GTM-W8MBF3JG (GA4 G-5MXT2WHDE9 + Clarity),
                // GTM-WKKD98CT (Google Ads AW-18590991405). Both share one dataLayer.
                ['GTM-W8MBF3JG', 'GTM-WKKD98CT'].forEach(function(id){
                (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
                new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
                j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
                'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
                })(window,document,'script','dataLayer',id);
                });

                // Load gtag script
                var g = document.createElement('script');
                g.async = true;
                g.src = 'https://www.googletagmanager.com/gtag/js?id=AW-17953867063';
                document.head.appendChild(g);
              }

              if ('requestIdleCallback' in window) {
                requestIdleCallback(function() { setTimeout(loadTrackingBundles, 1500); }, { timeout: 3500 });
              } else {
                window.addEventListener('load', function() { setTimeout(loadTrackingBundles, 1500); });
              }
              ['scroll', 'touchstart', 'click'].forEach(function(ev) {
                window.addEventListener(ev, loadTrackingBundles, { once: true, passive: true });
              });
            `,
          }}
        />
      </head>
      <body className={montserrat.className} suppressHydrationWarning>
        {/* GTM noscript fallback — zero JS cost */}
        <OpenAIPixel />
        <GokwikCheckout />
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-W8MBF3JG"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-WKKD98CT"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: 'none' }}
            src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
            alt=""
          />
        </noscript>
        <Script
          id="aisensy-wa-widget"
          src="https://d3mkw6s8thqya7.cloudfront.net/integration-plugin.js"
          strategy="lazyOnload"
          {...{
            'widget-id':
              process.env.NEXT_PUBLIC_AISENSY_WA_WIDGET_ID || 'aabvei',
          }}
        />
        <Script id="fiberise-analytics" strategy="lazyOnload">
          {`(function(){
            var origin=${JSON.stringify(process.env.NEXT_PUBLIC_ANALYTICS_ORIGIN || (process.env.NODE_ENV === 'development' ? 'http://localhost:3100' : ''))};
            if(!origin) return;
            fetch(origin+'/api/health',{mode:'cors'}).then(function(r){
              if(!r.ok || window.__FIBERISE_ANALYTICS__) return;
              var s=document.createElement('script');
              s.src=origin+'/collect.js';
              s.async=true;
              document.head.appendChild(s);
            }).catch(function(){});
          })();`}
        </Script>
        <AuthProvider>
          <LoginDialogProvider>
            <SiteChrome>{children}</SiteChrome>
          </LoginDialogProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
