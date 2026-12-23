import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Product from '@/lib/models/Product';
import Category from '@/lib/models/Category';
import Setting from '@/lib/models/Setting';

export const dynamic = 'force-dynamic';

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://qarvan.pk';

  let categories = [];
  let products = [];
  let shippingRate = 250;
  let whatsappNumber = '';

  try {
    await connectDB();
    const [catsDocs, prodsDocs, settingsDoc] = await Promise.all([
      Category.find().sort({ createdAt: 1 }).lean(),
      Product.find({ isPublished: true }).sort({ featured: -1, createdAt: -1 }).lean(),
      Setting.findOne({ key: 'main_settings' }).lean(),
    ]);
    const hiddenSlugs = new Set((catsDocs || []).filter((c) => c.isPublished === false).map((c) => c.slug));
    products = (prodsDocs || []).filter((p) => !hiddenSlugs.has(p.category));
    const activeSlugs = new Set(products.map((p) => p.category));
    categories = (catsDocs || []).filter((c) => c.isPublished !== false && activeSlugs.has(c.slug));
    if (settingsDoc?.shippingRate) shippingRate = settingsDoc.shippingRate;
    if (settingsDoc?.whatsappNumber) whatsappNumber = settingsDoc.whatsappNumber;
  } catch {
    // Serve core store summary even if DB is temporarily unreachable
  }

  const lines = [
    '# QARVAN Pakistan',
    '',
    '> Online store in Pakistan specializing in mini pocket thermal printers, thermal paper rolls, smart gadgets, everyday essentials, and workspace accessories.',
    '',
    `Website: ${baseUrl}`,
    `Sitemap: ${baseUrl}/sitemap.xml`,
    whatsappNumber ? `WhatsApp Support: https://wa.me/${String(whatsappNumber).replace(/\D/g, '')}` : null,
    '',
    '## Store Policies & Delivery',
    `- Shipping: Flat Rs. ${shippingRate} nationwide across Pakistan (2–4 business days).`,
    '- Payment Methods: Advance Payment (no extra fee) or Cash on Delivery / COD (+6% COD fee).',
    '- Returns: 7-day replacement/return guarantee for damaged or defective items.',
    '',
    '## Main Pages',
    `- [Home](${baseUrl}/): Featured picks, categories, and best-selling gadgets.`,
    `- [Shop All Products](${baseUrl}/shop): Full product catalog with category filters.`,
    `- [About Us](${baseUrl}/about): Store background and contact details.`,
    `- [Return & Refund Policy](${baseUrl}/return-policy): 7-day return and replacement rules.`,
    `- [Privacy Policy](${baseUrl}/privacy-policy): Customer data and order privacy.`,
    `- [Terms & Conditions](${baseUrl}/terms): Ordering terms and shipping conditions.`,
    '',
  ].filter((l) => l !== null);

  if (categories.length > 0) {
    lines.push('## Categories');
    for (const c of categories) {
      const desc = c.tagline ? `: ${c.tagline}` : '';
      lines.push(`- [${c.name}](${baseUrl}/category/${c.slug})${desc}`);
    }
    lines.push('');
  }

  if (products.length > 0) {
    lines.push('## Products');
    for (const p of products) {
      const price = `Rs. ${Number(p.price || 0).toLocaleString()}`;
      const stock = p.stock > 0 ? 'In Stock' : 'Out of Stock';
      const summary = p.shortDescription ? ` — ${p.shortDescription}` : '';
      lines.push(`- [${p.name}](${baseUrl}/product/${p.slug}) (${price}, ${stock})${summary}`);
    }
    lines.push('');
  }

  return new NextResponse(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=300',
    },
  });
}

