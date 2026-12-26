import { ShopClient } from '@/components/ShopClient';
import { connectDB } from '@/lib/db';
import Category from '@/lib/models/Category';
import Product from '@/lib/models/Product';
import { CATEGORY_SEO, buildBreadcrumbSchema, buildCollectionPageSchema, buildFaqSchema, canonicalUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const fallbackLabel = slug.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  const seo = CATEGORY_SEO[slug];
  let label = fallbackLabel;
  let description = seo?.description || `Browse ${fallbackLabel} products at QARVAN Pakistan. Flat Rs. 250 shipping, Cash on Delivery & Advance Payment.`;
  let image = '/logo/03-square-dark.png';
  let productCount = 0;

  let catDoc = null;
  try {
    await connectDB();
    const [cat, count] = await Promise.all([
      Category.findOne({ slug }).lean(),
      Product.countDocuments({ category: slug, isPublished: true }),
    ]);
    catDoc = cat;
    productCount = count;
    if (cat) {
      label = cat.name || fallbackLabel;
      if (cat.isPublished === false) {
        productCount = 0;
      } else {
        if (cat.seoDescription) {
          description = cat.seoDescription;
        } else if (!seo?.description && count > 0 && cat.tagline) {
          description = `${cat.tagline}. Order online in Pakistan at QARVAN with flat Rs. 250 shipping and Cash on Delivery.`;
        }
        if (cat.image && count > 0) image = cat.image;
      }
    }
  } catch {
    // Fallback to slug-based metadata
  }

  const isEmpty = productCount === 0;
  const title = isEmpty
    ? `${label} | QARVAN`
    : (catDoc?.seoTitle || seo?.title || `${label} Price in Pakistan | Buy Online | QARVAN`);
  const url = canonicalUrl(`/category/${slug}`);
  return {
    title,
    description: isEmpty ? `No products currently available in ${label} at QARVAN Pakistan.` : description,
    alternates: {
      canonical: url,
    },
    ...(isEmpty ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      type: 'website',
      url,
      title,
      description: isEmpty ? `No products currently available in ${label} at QARVAN Pakistan.` : description,
      images: [{ url: image, width: 1200, height: 630, alt: label }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: isEmpty ? `No products currently available in ${label} at QARVAN Pakistan.` : description,
      images: [image],
    },
  };
}

export default async function CategoryPage({ params }) {
  const { slug } = await params;
  const fallbackLabel = slug.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  let label = fallbackLabel;
  let productCount = 0;
  let catDoc = null;
  try {
    await connectDB();
    const [cat, count] = await Promise.all([
      Category.findOne({ slug }).select('name isPublished guideHeading guideText faqs seoDescription createdAt updatedAt').lean(),
      Product.countDocuments({ category: slug, isPublished: true }),
    ]);
    catDoc = cat;
    if (cat?.name) label = cat.name;
    productCount = cat?.isPublished === false ? 0 : count;
  } catch {
    // Fallback label
  }

  const defaultSeo = CATEGORY_SEO[slug] || null;
  let seo = null;
  if (productCount > 0) {
    const dbParagraphs = catDoc?.guideText
      ? String(catDoc.guideText).split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
      : [];
    const dbFaqs = Array.isArray(catDoc?.faqs)
      ? catDoc.faqs.filter((f) => f?.q && f?.a).map((f) => ({ q: f.q, a: f.a }))
      : [];

    if (defaultSeo || dbParagraphs.length > 0 || dbFaqs.length > 0) {
      seo = {
        h1: defaultSeo?.h1 || null,
        introHeading: catDoc?.guideHeading || defaultSeo?.introHeading || `About ${label}`,
        introParagraphs: dbParagraphs.length > 0 ? dbParagraphs : (defaultSeo?.introParagraphs || []),
        faqs: dbFaqs.length > 0 ? dbFaqs : (defaultSeo?.faqs || []),
      };
    }
  }

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', url: '/' },
    { name: label, url: `/category/${slug}` },
  ]);
  const collectionSchema = productCount > 0
    ? buildCollectionPageSchema({
      name: label,
      url: `/category/${slug}`,
      description: catDoc?.seoDescription || defaultSeo?.description || '',
      datePublished: catDoc?.createdAt,
      dateModified: catDoc?.updatedAt,
    })
    : null;
  const faqSchema = seo?.faqs?.length ? buildFaqSchema(seo.faqs) : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {collectionSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
        />
      )}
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

