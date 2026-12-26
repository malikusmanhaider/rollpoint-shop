import { connectDB } from '@/lib/db';
import Review from '@/lib/models/Review';
import { HomeClient } from '@/components/HomeClient';
import { buildOrganizationSchema, buildWebSiteSchema } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Mini Printer, Thermal Rolls & Gadgets Pakistan | QARVAN',
  description: 'Shop pocket printers, 57mm thermal rolls, rechargeable fans & smart gadgets in Pakistan at QARVAN. Flat Rs. 250 shipping, COD & Advance Payment.',
  alternates: {
    canonical: 'https://qarvan.pk',
  },
  openGraph: {
    type: 'website',
    siteName: 'QARVAN',
    url: 'https://qarvan.pk',
    title: 'Mini Printer, Thermal Rolls & Gadgets Pakistan | QARVAN',
    description: 'Shop pocket printers, 57mm thermal rolls, rechargeable fans & smart gadgets in Pakistan at QARVAN. Flat Rs. 250 shipping, COD & Advance Payment.',
    images: [{ url: '/logo/03-square-dark.png', width: 2000, height: 2000, alt: 'QARVAN' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mini Printer, Thermal Rolls & Gadgets Pakistan | QARVAN',
    description: 'Shop pocket printers, 57mm thermal rolls, rechargeable fans & smart gadgets in Pakistan at QARVAN. Flat Rs. 250 shipping & COD.',
    images: ['/logo/03-square-dark.png'],
  },
};

export default async function HomePage() {
  let realReviewStats = { avg: null, count: 0 };
  try {
    await connectDB();
    const approved = await Review.find({ status: 'approved' }).select('rating').lean();
    if (approved.length > 0) {
      const valid = approved.filter((r) => typeof r.rating === 'number' && r.rating >= 1 && r.rating <= 5);
      if (valid.length > 0) {
        const avg = valid.reduce((sum, r) => sum + r.rating, 0) / valid.length;
        realReviewStats = { avg: avg.toFixed(1), count: valid.length };
      }
    }
  } catch {
    realReviewStats = { avg: null, count: 0 };
  }

  const orgSchema = buildOrganizationSchema();
  const webSiteSchema = buildWebSiteSchema();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteSchema) }}
      />
      <HomeClient realReviewStats={realReviewStats} />
    </>
  );
}
