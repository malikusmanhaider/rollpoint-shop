import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Category from '@/lib/models/Category';
import Product from '@/lib/models/Product';
import { CANONICAL_BASE, CATEGORY_SEO, STORE_INFO } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function GET() {
  const groups = [];

  try {
    await connectDB();
    const [catsDocs, prodsDocs] = await Promise.all([
      Category.find().sort({ createdAt: 1 }).lean(),
      Product.find({ isPublished: true }).select('category').lean(),
    ]);
    const activeSlugs = new Set((prodsDocs || []).map((p) => p.category));

    for (const c of catsDocs || []) {
      if (c.isPublished === false || !activeSlugs.has(c.slug)) continue;
      const dbFaqs = Array.isArray(c.faqs)
        ? c.faqs.filter((f) => f?.q && f?.a).map((f) => ({ question: f.q, answer: f.a }))
        : [];
      const fallbackFaqs = (CATEGORY_SEO[c.slug]?.faqs || []).map((f) => ({
        question: f.q,
        answer: f.a,
      }));
      const faqs = dbFaqs.length > 0 ? dbFaqs : fallbackFaqs;
      if (faqs.length > 0) {
        groups.push({
          category: c.name,
          url: `${CANONICAL_BASE}/category/${c.slug}`,
          faqs,
        });
      }
    }
  } catch {
    for (const [slug, data] of Object.entries(CATEGORY_SEO)) {
      if (Array.isArray(data.faqs) && data.faqs.length > 0) {
        groups.push({
          category: slug,
          url: `${CANONICAL_BASE}/category/${slug}`,
          faqs: data.faqs.map((f) => ({ question: f.q, answer: f.a })),
        });
      }
    }
  }

  return NextResponse.json(
    {
      brand: STORE_INFO.name,
      url: CANONICAL_BASE,
      faqGroups: groups,
    },
    {
      headers: {
        'Cache-Control': 'public, max-age=300, s-maxage=300',
      },
    }
  );
}
