import { ShopClient } from '@/components/ShopClient';
import { connectDB } from '@/lib/db';
import Category from '@/lib/models/Category';
import { CATEGORY_SEO, buildBreadcrumbSchema, buildFaqSchema, canonicalUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const fallbackLabel = slug.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  const seo = CATEGORY_SEO[slug];
  let label = fallbackLabel;
  let description = seo?.description || `Buy ${fallbackLabel} in Pakistan at QARVAN. Flat Rs. 250 shipping, Cash on Delivery & Advance Payment.`;
  let image = '/logo/03-square-dark.png';

  try {
    await connectDB();
    const cat = await Category.findOne({ slug }).lean();
    if (cat) {
      label = cat.name || fallbackLabel;
      if (!seo?.description && cat.tagline) {
        description = `${cat.tagline}. Order online in Pakistan at QARVAN with flat Rs. 250 shipping and Cash on Delivery.`;
      }
      if (cat.image) image = cat.image;
    }
  } catch {
    // Fallback to slug-based metadata
  }

  const title = seo?.title || `${label} Price in Pakistan | Buy Online | QARVAN`;
  const url = canonicalUrl(`/category/${slug}`);
  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: 'website',
      url,
      title,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: label }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  };
}

export default async function CategoryPage({ params }) {
  const { slug } = await params;
  const fallbackLabel = slug.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  let label = fallbackLabel;
  try {
    await connectDB();
    const cat = await Category.findOne({ slug }).select('name').lean();
    if (cat?.name) label = cat.name;
  } catch {
    // Fallback label
  }

  const seo = CATEGORY_SEO[slug] || null;
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', url: '/' },
    { name: label, url: `/category/${slug}` },
  ]);
  const faqSchema = seo?.faqs?.length ? buildFaqSchema(seo.faqs) : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
      <ShopClient initialCategory={slug} seoContent={seo} />
    </>
  );
}

