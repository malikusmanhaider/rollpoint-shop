'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Cookie } from 'lucide-react';

const COOKIE_KEY = 'qarvan_cookie_accepted';

export function CookieBanner() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (pathname?.startsWith('/admin')) {
      setVisible(false);
      return;
    }
    try {
      const accepted = localStorage.getItem(COOKIE_KEY);
      if (!accepted) setVisible(true);
    } catch {
      setVisible(true);
    }
  }, [pathname]);

  const handleAccept = () => {
    try {
      localStorage.setItem(COOKIE_KEY, '1');
    } catch {}
    setVisible(false);
  };

  if (!visible || pathname?.startsWith('/admin')) return null;

  return (
    <div
      className="kv-cookie-banner"
      role="region"
      aria-label="Cookie notice"
    >
      <div className="kv-cookie-inner">
        <span className="kv-cookie-ico" aria-hidden="true">
          <Cookie style={{ width: 17, height: 17 }} />
        </span>
        <p className="kv-cookie-text">
          We use cookies and Google Analytics to improve your shopping experience.{' '}
          <Link href="/privacy-policy">Privacy Policy</Link>
        </p>
        <button
          type="button"
          className="kv-cookie-btn"
          onClick={handleAccept}
        >
          Accept
        </button>
      </div>
    </div>
  );
}

