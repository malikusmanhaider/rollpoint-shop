import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Product from '@/lib/models/Product';
import Category from '@/lib/models/Category';
import { CANONICAL_BASE, getProductDisplayName, getProductShortDescription } from '@/lib/seo';

export const dynamic = 'force-dynamic';

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET() {
  let products = [];
  try {
    await connectDB();
    const [catsDocs, prodsDocs] = await Promise.all([
      Category.find().lean(),
      Product.find({ isPublished: true }).sort({ updatedAt: -1 }).lean(),
    ]);
    const hiddenSlugs = new Set((catsDocs || []).filter((c) => c.isPublished === false).map((c) => c.slug));
    products = (prodsDocs || []).filter((p) => !hiddenSlugs.has(p.category));
  } catch {
    products = [];
  }

  const itemsXml = products.map((p) => {
    const url = `${CANONICAL_BASE}/product/${p.slug}`;
    const title = getProductDisplayName(p);
    const desc = `${getProductShortDescription(p)} Price: Rs. ${Number(p.price || 0).toLocaleString('en-US')}. Flat Rs. 250 delivery across Pakistan.`;
    const pubDate = p.updatedAt ? new Date(p.updatedAt).toUTCString() : new Date().toUTCString();
    return [
      '    <item>',
      `      <title>${escapeXml(title)}</title>`,
      `      <link>${escapeXml(url)}</link>`,
      `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
      `      <description>${escapeXml(desc)}</description>`,
      `      <author>${escapeXml('QARVAN')}</author>`,
      `      <pubDate>${pubDate}</pubDate>`,
      '    </item>',
    ].join('\n');
  }).join('\n');

  const rss = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    '    <title>QARVAN Pakistan — Products &amp; Updates</title>',
    `    <link>${CANONICAL_BASE}</link>`,
    '    <description>Mini printers, 57mm thermal rolls, smart gadgets and everyday essentials delivered across Pakistan by QARVAN.</description>',
    '    <language>en-PK</language>',
    `    <atom:link href="${CANONICAL_BASE}/feed.xml" rel="self" type="application/rss+xml" />`,
    itemsXml,
    '  </channel>',
    '</rss>',
  ].join('\n');

  return new NextResponse(rss, {
    status: 200,
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=300',
    },
  });
}
