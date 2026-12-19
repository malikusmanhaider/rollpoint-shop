export default function robots() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://rollspoint.onrender.com';
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/checkout', '/api/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

