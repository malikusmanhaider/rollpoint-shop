import { ContactClient } from '@/components/ContactClient';
import { buildBreadcrumbSchema } from '@/lib/seo';

export const metadata = {
  title: 'Contact Us | QARVAN',
  description: 'Contact QARVAN Pakistan on WhatsApp at 0308 9134302. Visit us at Rehmat Plaza, Main Road, Pakistan Town Phase 2, Islamabad. Open 24 hours, Friday closed.',
  alternates: {
    canonical: 'https://qarvan.pk/contact',
  },
  openGraph: {
    type: 'website',
    url: 'https://qarvan.pk/contact',
    title: 'Contact Us | QARVAN',
    description: 'Contact QARVAN Pakistan on WhatsApp at 0308 9134302. Rehmat Plaza, Main Road, Pakistan Town Phase 2, Islamabad.',
    images: [{ url: '/logo/03-square-dark.png', width: 2000, height: 2000, alt: 'Contact QARVAN' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contact Us | QARVAN',
    description: 'WhatsApp QARVAN at 0308 9134302 — Rehmat Plaza, Main Road, Pakistan Town Phase 2, Islamabad.',
    images: ['/logo/03-square-dark.png'],
  },
};

export default function ContactPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', url: '/' },
    { name: 'Contact Us', url: '/contact' },
  ]);
  const contactSchema = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'Contact Us | QARVAN',
    url: 'https://qarvan.pk/contact',
    mainEntity: {
      '@type': 'Organization',
      name: 'QARVAN',
      url: 'https://qarvan.pk',
      telephone: '+92-308-9134302',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Rehmat Plaza, Main Road, Pakistan Town Phase 2',
        addressLocality: 'Islamabad',
        postalCode: '45720',
        addressCountry: 'PK',
      },
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Saturday', 'Sunday'],
          opens: '00:00',
          closes: '23:59',
        },
      ],
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactSchema) }}
      />
      <ContactClient />
    </>
  );
}

