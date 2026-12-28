'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ArrowUp } from 'lucide-react';
import { useStore } from './StoreContext';

export function FloatingActions() {
  const pathname = usePathname();
  const { settings } = useStore();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowTop(window.scrollY > 360);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (pathname?.startsWith('/admin')) return null;

  const waDisplay = settings?.whatsappNumber || '0308 9134302';
  const waIntl = (settings?.whatsappIntl || '923089134302').replace(/\D/g, '') || '923089134302';
  const waHref = `https://wa.me/${waIntl}`;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="kv-float-actions" aria-label="Quick actions">
      {showTop && (
        <button
          type="button"
          className="kv-float-top"
          onClick={scrollToTop}
          aria-label="Back to top"
          title="Back to top"
        >
          <ArrowUp style={{ width: 18, height: 18 }} />
        </button>
      )}
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        className="kv-float-wa"
        aria-label={`Chat on WhatsApp (${waDisplay})`}
        title={`Chat on WhatsApp: ${waDisplay}`}
      >
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" style={{ width: 28, height: 28 }}>
          <path
            fill="#fff"
            d="M16 4C9.373 4 4 9.373 4 16c0 2.116.555 4.104 1.525 5.828L4 28l6.364-1.49A11.94 11.94 0 0 0 16 28c6.627 0 12-5.373 12-12S22.627 4 16 4zm6.96 16.92c-.29.82-1.7 1.58-2.34 1.67-.6.08-1.36.12-2.19-.14-.5-.16-1.15-.38-1.98-.74-3.48-1.5-5.75-5.02-5.93-5.25-.17-.23-1.42-1.89-1.42-3.6s.9-2.56 1.22-2.91c.32-.35.7-.44.93-.44h.67c.21 0 .5-.08.78.6.29.7.99 2.41 1.07 2.58.09.18.15.38.03.61-.12.23-.18.38-.35.58-.17.2-.37.45-.52.6-.18.17-.36.36-.15.71.2.35.9 1.49 1.94 2.41 1.33 1.19 2.46 1.56 2.81 1.73.35.18.56.15.76-.09.2-.23.88-1.02 1.11-1.37.23-.35.47-.29.79-.17.32.11 2.05.97 2.4 1.14.35.17.59.26.67.41.09.15.09.85-.2 1.67z"
          />
        </svg>
      </a>
    </div>
  );
}

