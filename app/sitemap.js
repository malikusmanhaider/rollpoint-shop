import { connectDB } from '@/lib/db';
import Product from '@/lib/models/Product';
import Category from '@/lib/models/Category';

export const dynamic = 'force-dynamic';

export default async function sitemap() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://qarvan.pk';
  const staticRoutes = ['', '/shop', '/about', '/return-policy', '/privacy-policy', '/terms'].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'daily',
    priority: route === '' ? 1.0 : 0.8,
  }));

  try {
    await connectDB();
    const [products, categories] = await Promise.all([
      Product.find({ isPublished: true }).select('slug category updatedAt').lean(),
      Category.find().select('slug updatedAt').lean(),
    ]);

    const activeSlugs = new Set(products.map((p) => p.category));
    const categoryRoutes = categories
      .filter((c) => activeSlugs.has(c.slug))
      .map((c) => ({
        url: `${baseUrl}/category/${c.slug}`,
        lastModified: c.updatedAt || new Date(),
        changeFrequency: 'weekly',
        priority: 0.7,
      }));

    const productRoutes = products.map((p) => ({
      url: `${baseUrl}/product/${p.slug}`,
      lastModified: p.updatedAt || new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    }));

    return [...staticRoutes, ...categoryRoutes, ...productRoutes];
  } catch {
    return staticRoutes;
  }
}

