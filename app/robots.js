export default function robots() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://qarvan.pk';
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/checkout', '/api/', '/search', '/test'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

