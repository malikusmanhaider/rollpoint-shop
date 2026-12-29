import { notFound } from 'next/navigation';
import { connectDB } from '@/lib/db';
import Product from '@/lib/models/Product';
import Review from '@/lib/models/Review';
import { ProductDetailClient } from '@/components/ProductDetailClient';
import {
  PRODUCT_SEO,
  buildBreadcrumbSchema,
  buildProductSchema,
  canonicalUrl,
  getProductDisplayName,
  getProductShortDescription,
} from '@/lib/seo';
import { PRODUCT_FAQS } from '@/lib/productFaqs';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  try {
    await connectDB();
    const product = await Product.findOne({ slug, isPublished: true }).lean();
    if (!product) return { title: 'Product Not Found | QARVAN' };

    const seo = PRODUCT_SEO[product.slug];
    const displayName = getProductDisplayName(product);
    const title = seo?.title || `${displayName.slice(0, 48).trim()} | QARVAN`;
    const description = seo?.description
      || getProductShortDescription(product).slice(0, 158)
      || (product.description ? product.description.replace(/<[^>]*>/g, '').slice(0, 155) : '')
      || `Order ${displayName} for Rs. ${Number(product.price || 0).toLocaleString()} at QARVAN.`;
    const image = product.images?.[0] || '/logo/03-square-dark.png';
    const url = canonicalUrl(`/product/${slug}`);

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
        images: [{ url: image, width: 1200, height: 630, alt: displayName }],
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: [image],
      },
    };
  } catch {
    return { title: 'QARVAN' };
  }
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  await connectDB();
  const product = await Product.findOne({ slug, isPublished: true }).lean();
  if (!product) notFound();

  const [reviews, sameCategory] = await Promise.all([
    Review.find({
      $or: [{ productSlug: product.slug }, { productId: product.id }],
      status: 'approved',
    }).sort({ date: -1 }).lean(),
    Product.find({ category: product.category, isPublished: true, id: { $ne: product.id } }).limit(4).lean(),
  ]);

  let related = sameCategory;
  if (related.length < 4) {
    const excludeIds = [product.id, ...related.map((r) => r.id)];
    const extra = await Product.find({
      isPublished: true,
      id: { $nin: excludeIds },
    })
      .sort({ featured: -1, createdAt: -1 })
      .limit(4 - related.length)
      .lean();
    related = [...related, ...extra];
  }

  const displayName = getProductDisplayName(product);
  const productSchema = buildProductSchema(product, reviews);
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', url: '/' },
    { name: product.categoryName || product.category, url: `/category/${product.category}` },
    { name: displayName, url: `/product/${product.slug}` },
  ]);

  const faqs = PRODUCT_FAQS[product.slug] || [];
  const faqSchema = faqs.length ? {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  } : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <ProductDetailClient
        product={JSON.parse(JSON.stringify({ ...product, reviews }))}
        related={JSON.parse(JSON.stringify(related))}
      />
      {faqs.length > 0 && (
        <section className="container" style={{ padding: '8px 0 56px' }}>
          <h2 className="kv-sec-title" style={{ marginBottom: 18 }}>Frequently Asked Questions</h2>
          <div className="faq">
            {faqs.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

