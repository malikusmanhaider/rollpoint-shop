'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { captureUtmParams } from '@/lib/utm';

export function UtmTracker() {
  const pathname = usePathname();

  useEffect(() => {
    const utm = captureUtmParams();
    if (utm && typeof window !== 'undefined' && typeof window.gtag === 'function' && utm.utm_source) {
      window.gtag('event', 'utm_captured', {
        campaign_source: utm.utm_source,
        campaign_medium: utm.utm_medium || '',
        campaign_name: utm.utm_campaign || '',
      });
    }
  }, [pathname]);

  return null;
}

