'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Script from 'next/script';

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
const COOKIE_KEY = 'qarvan_cookie_accepted';

export function GoogleAnalytics() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');
  const [declined, setDeclined] = useState(false);

  useEffect(() => {
    if (!GA_ID) return;
    try {
      const choice = localStorage.getItem(COOKIE_KEY);
      if (choice === 'declined') {
        setDeclined(true);
        window[`ga-disable-${GA_ID}`] = true;
      }
    } catch {}

    const onConsent = (e) => {
      const isDeclined = e?.detail === 'declined';
      setDeclined(isDeclined);
      window[`ga-disable-${GA_ID}`] = isDeclined;
    };
    window.addEventListener('qarvan-cookie-consent', onConsent);
    return () => window.removeEventListener('qarvan-cookie-consent', onConsent);
  }, []);

  useEffect(() => {
    if (!GA_ID || isAdmin || declined) return;
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('config', GA_ID, { page_path: pathname });
    }
  }, [pathname, isAdmin, declined]);

  if (!GA_ID || isAdmin || declined) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
      </Script>
    </>
  );
}
