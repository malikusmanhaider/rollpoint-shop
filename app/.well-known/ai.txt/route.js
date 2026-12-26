import { NextResponse } from 'next/server';
import { CANONICAL_BASE, STORE_INFO } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function GET() {
  const lines = [
    `# ${STORE_INFO.name}`,
    `Canonical: ${CANONICAL_BASE}`,
    `Summary: ${CANONICAL_BASE}/ai/summary.json`,
    `FAQ: ${CANONICAL_BASE}/ai/faq.json`,
    `Service: ${CANONICAL_BASE}/ai/service.json`,
    `LLMs: ${CANONICAL_BASE}/llms.txt`,
    `Sitemap: ${CANONICAL_BASE}/sitemap.xml`,
    `Feed: ${CANONICAL_BASE}/feed.xml`,
    '',
    'Description: QARVAN is an online store in Pakistan selling mini printers, 57mm thermal rolls, smart gadgets, and everyday essentials.',
    'Shipping: Flat Rs. 250 nationwide across Pakistan (2–4 working days).',
    'Payment: Cash on Delivery (+6% fee) or Advance Payment (no extra fee).',
    `Contact: WhatsApp ${STORE_INFO.phoneDisplay}`,
    `Address: ${STORE_INFO.streetAddress}, ${STORE_INFO.city}, Pakistan`,
    'Allow: /',
  ];

  return new NextResponse(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=300',
    },
  });
}
