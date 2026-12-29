'use client';

import { useState } from 'react';
import { ArrowUpRight, Clock, MapPin, MessageCircle, Send } from 'lucide-react';
import { useStore } from './StoreContext';
import { CopyButton } from './CopyButton';

const WA_INTL = '923089134302';
const WA_DISPLAY = '0308 9134302';
const SHOP_ADDRESS = 'Rehmat Plaza, Main Road, Pakistan Town Phase 2, Islamabad';
const DEFAULT_MAPS_URL = 'https://maps.app.goo.gl/N9xDnGzuN3n8PbCD6?g_st=awb';

const SOCIAL_CHANNELS = [
  {
    name: 'Facebook',
    handle: 'Qarvan',
    href: 'https://www.facebook.com/61597983807463',
    color: '#1877F2',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={{ width: 22, height: 22 }}>
        <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5H16.7V4.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V11H7.2v3H10v8h3.5z" />
      </svg>
    ),
  },
  {
    name: 'Instagram',
    handle: '@qarvan.pk',
    href: 'https://www.instagram.com/qarvan.pk',
    color: '#E4405F',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ width: 22, height: 22 }}>
        <rect x="2" y="2" width="20" height="20" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    name: 'TikTok',
    handle: '@qarvanpk',
    href: 'https://www.tiktok.com/@qarvanpk',
    color: '#1c1b18',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={{ width: 21, height: 21 }}>
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.86.12V9.4a6.33 6.33 0 0 0-.86-.06A6.34 6.34 0 0 0 3.14 15.7a6.34 6.34 0 0 0 10.82 4.48 6.28 6.28 0 0 0 1.86-4.48V8.8a8.28 8.28 0 0 0 4.84 1.56V6.91a4.8 4.8 0 0 1-1.07-.22z" />
      </svg>
    ),
  },
  {
    name: 'YouTube',
    handle: '@Qarvan-pk',
    href: 'https://www.youtube.com/@Qarvan-pk',
    color: '#FF0000',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={{ width: 23, height: 23 }}>
        <path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.51A3.02 3.02 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3.02 3.02 0 0 0 2.12 2.14c1.88.51 9.38.51 9.38.51s7.5 0 9.38-.51a3.02 3.02 0 0 0 2.12-2.14A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.25 3.6-6.25 3.6z" />
      </svg>
    ),
  },
  {
    name: 'Pinterest',
    handle: 'QARVAN',
    href: 'https://www.pinterest.com/qarvanpk',
    color: '#BD081C',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={{ width: 21, height: 21 }}>
        <path d="M12.017 2C6.486 2 2 6.486 2 12.017c0 4.24 2.636 7.865 6.357 9.318-.088-.792-.167-2.006.035-2.869.182-.78 1.172-4.97 1.172-4.97s-.299-.6-.299-1.486c0-1.39.806-2.428 1.81-2.428.852 0 1.264.64 1.264 1.408 0 .858-.546 2.14-.828 3.33-.236.995.5 1.807 1.48 1.807 1.778 0 3.144-1.874 3.144-4.58 0-2.393-1.72-4.068-4.176-4.068-2.845 0-4.516 2.135-4.516 4.34 0 .859.331 1.781.745 2.281a.3.3 0 0 1 .069.288l-.278 1.133c-.044.183-.145.223-.335.134-1.249-.581-2.03-2.407-2.03-3.874 0-3.154 2.292-6.052 6.608-6.052 3.469 0 6.165 2.473 6.165 5.776 0 3.447-2.173 6.22-5.19 6.22-1.013 0-1.965-.525-2.291-1.148l-.623 2.378c-.226.869-.835 1.958-1.244 2.621.937.29 1.931.446 2.962.446 5.531 0 10.017-4.486 10.017-10.017C22.034 6.486 17.548 2 12.017 2z" />
      </svg>
    ),
  },
];

export function ContactClient() {
  const { settings, toast } = useStore();
  const mapsUrl = settings?.googleMapsUrl || DEFAULT_MAPS_URL;

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) {
      toast('Please fill your name, phone number, and message.', 'error');
      return;
    }
    const text = [
      'Hi QARVAN! I have a question from qarvan.pk/contact:',
      '',
      `Name: ${name.trim()}`,
      `Phone/WhatsApp: ${phone.trim()}`,
      `Message: ${message.trim()}`,
    ].join('\n');
    const url = `https://wa.me/${WA_INTL}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    toast('Opening WhatsApp with your message…', 'success');
  };

  return (
    <section className="kv-shop-page">
      <div className="container" style={{ maxWidth: 980 }}>
        {/* Hero + Primary WhatsApp CTA */}
        <div
          className="kv-shop-hero-tile"
          style={{
            marginBottom: 22,
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <p className="kv-kicker" style={{ margin: 0 }}>// We reply fast</p>
          <h1 className="kv-sec-title" style={{ fontSize: 'clamp(2rem,4.5vw,3.2rem)', margin: 0 }}>
            Contact QARVAN
          </h1>
          <p style={{ color: 'var(--ink-2)', fontSize: 15.5, lineHeight: 1.65, maxWidth: 580, margin: 0 }}>
            Kisi product, order, delivery ya bulk rate ke baray mein poochna ho to hum se seedha rabta karein — aap ko jald jawab milega.
          </p>

          <a
            href={`https://wa.me/${WA_INTL}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
              background: '#25D366',
              color: '#fff',
              fontWeight: 700,
              fontSize: 16.5,
              padding: '15px 28px',
              minHeight: 54,
              borderRadius: 999,
              boxShadow: '0 10px 26px rgba(37,211,102,0.28)',
              width: '100%',
              maxWidth: 390,
              marginTop: 6,
            }}
          >
            <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" style={{ width: 24, height: 24, flexShrink: 0 }}>
              <circle cx="16" cy="16" r="16" fill="#fff" fillOpacity="0.2" />
              <path
                fill="#fff"
                d="M23.1 19.3c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.2-1.3-.5-2.5-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6.1-.1.3-.3.5-.5.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.2-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.2.2 2 3.1 4.9 4.3.7.3 1.2.5 1.7.6.7.2 1.3.2 1.8.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.2-.3-.3-.6-.4z"
              />
            </svg>
            <span>Chat on WhatsApp</span>
          </a>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            <p className="kv-mono" style={{ margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--ink)' }}>
              WhatsApp: <a href={`https://wa.me/${WA_INTL}`} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', textDecoration: 'underline' }}>{WA_DISPLAY}</a>
            </p>
            <CopyButton value={WA_DISPLAY} label="Copy" ariaLabel="Copy WhatsApp number" />
          </div>
        </div>

        {/* Social Channels */}
        <section className="kv-checkout-tile" style={{ marginBottom: 22 }}>
          <p className="kv-kicker" style={{ margin: 0 }}>// Follow &amp; Message</p>
          <h2 className="kv-display" style={{ fontSize: 24, margin: '6px 0 16px' }}>Social Media Channels</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: 12 }}>
            {SOCIAL_CHANNELS.map((ch) => (
              <a
                key={ch.name}
                href={ch.href}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  padding: '14px 16px',
                  minHeight: 62,
                  borderRadius: 16,
                  border: '1px solid var(--line)',
                  background: 'var(--paper)',
                  color: 'var(--ink)',
                  textDecoration: 'none',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 11, minWidth: 0 }}>
                  <span
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 12,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: ch.color,
                      color: '#fff',
                      flexShrink: 0,
                    }}
                  >
                    {ch.icon}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{ch.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {ch.handle}
                    </div>
                  </div>
                </div>
                <ArrowUpRight style={{ width: 16, height: 16, color: 'var(--accent)', flexShrink: 0 }} />
              </a>
            ))}
          </div>
        </section>

        {/* Address / Timing + Contact Form */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 20, alignItems: 'start' }}>
          {/* Shop Info */}
          <div className="kv-checkout-tile" style={{ display: 'grid', gap: 18 }}>
            <div>
              <p className="kv-kicker" style={{ margin: 0 }}>// Visit Us</p>
              <h2 className="kv-display" style={{ fontSize: 24, margin: '6px 0 0' }}>Shop Details</h2>
            </div>

            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <span style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(47,71,208,0.1)', color: 'var(--accent)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <MapPin style={{ width: 20, height: 20 }} />
              </span>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 4 }}>Address</div>
                <p style={{ margin: 0, color: 'var(--ink-2)', fontSize: 14, lineHeight: 1.6 }}>
                  {SHOP_ADDRESS}
                </p>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="kv-btn-dark"
                  style={{ marginTop: 12, minHeight: 46, padding: '10px 18px', fontSize: 13.5, background: 'var(--accent)', display: 'inline-flex', alignItems: 'center', gap: 8 }}
                >
                  <MapPin style={{ width: 16, height: 16 }} /> Open in Google Maps
                </a>
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--line)', paddingTop: 16, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <span style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(47,71,208,0.1)', color: 'var(--accent)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Clock style={{ width: 20, height: 20 }} />
              </span>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 4 }}>Shop Timing</div>
                <p style={{ margin: 0, color: 'var(--ink-2)', fontSize: 14, lineHeight: 1.6 }}>
                  <strong>Open 24 hours</strong><br />
                  Friday closed
                </p>
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--line)', paddingTop: 16, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <span style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(37,211,102,0.12)', color: '#1b8a46', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <MessageCircle style={{ width: 20, height: 20 }} />
              </span>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 4 }}>WhatsApp Number</div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <a href={`https://wa.me/${WA_INTL}`} target="_blank" rel="noopener noreferrer" className="kv-mono" style={{ fontWeight: 700, fontSize: 15, color: 'var(--accent)', textDecoration: 'underline' }}>
                    {WA_DISPLAY}
                  </a>
                  <CopyButton value={WA_DISPLAY} label="Copy" ariaLabel="Copy WhatsApp number" />
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form -> WhatsApp */}
          <div className="kv-checkout-tile">
            <p className="kv-kicker" style={{ margin: 0 }}>// Quick Message</p>
            <h2 className="kv-display" style={{ fontSize: 24, margin: '6px 0 8px' }}>Send us a message</h2>
            <p style={{ margin: '0 0 16px', fontSize: 13.5, color: 'var(--ink-2)', lineHeight: 1.55 }}>
              Neeche details likhein aur submit karein — aap ka message seedha humaray WhatsApp par khul jayega.
            </p>

            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14 }}>
              <div className="kv-input-wrap">
                <label htmlFor="contact-name">Your Name *</label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ali Raza"
                  style={{ minHeight: 48 }}
                />
              </div>

              <div className="kv-input-wrap">
                <label htmlFor="contact-phone">Phone / WhatsApp Number *</label>
                <input
                  id="contact-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 0300 1234567"
                  style={{ minHeight: 48 }}
                />
              </div>

              <div className="kv-input-wrap">
                <label htmlFor="contact-message">Message *</label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your question or order inquiry..."
                />
              </div>

              <button
                type="submit"
                className="kv-btn-dark"
                style={{
                  width: '100%',
                  justifyContent: 'center',
                  minHeight: 52,
                  fontSize: 15,
                  background: 'var(--accent)',
                  gap: 8,
                }}
              >
                <Send style={{ width: 17, height: 17 }} /> Send on WhatsApp
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

