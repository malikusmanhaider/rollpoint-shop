import { CodCalculatorClient } from '@/components/CodCalculatorClient';
import { buildBreadcrumbSchema } from '@/lib/seo';

export const metadata = {
  title: 'COD Calculator Pakistan & Delivery Charges Tool | QARVAN',
  description: 'Free COD calculator Pakistan & delivery charges calculator Pakistan. Compare Advance Payment vs Cash on Delivery (+6%) totals with Rs.250 shipping instantly.',
  alternates: {
    canonical: 'https://qarvan.pk/tools/cod-calculator',
  },
  openGraph: {
    type: 'website',
    url: 'https://qarvan.pk/tools/cod-calculator',
    title: 'COD Calculator Pakistan & Delivery Charges Tool | QARVAN',
    description: 'Free COD calculator Pakistan & delivery charges calculator Pakistan. Compare Advance Payment vs Cash on Delivery (+6%) totals instantly.',
    images: [{ url: '/logo/03-square-dark.png', width: 2000, height: 2000, alt: 'COD Calculator Pakistan | QARVAN' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'COD Calculator Pakistan & Delivery Charges Tool | QARVAN',
    description: 'Compare Advance Payment vs Cash on Delivery (+6%) totals with Rs.250 delivery in Pakistan.',
    images: ['/logo/03-square-dark.png'],
  },
};

export default function CodCalculatorPage() {
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', url: '/' },
    { name: 'COD Calculator Pakistan', url: '/tools/cod-calculator' },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <CodCalculatorClient />
    </>
  );
}

