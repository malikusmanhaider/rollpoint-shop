export const metadata = {
  title: 'About Us | QARVAN',
  description: 'Learn about QARVAN Pakistan — smart gadgets, mini thermal printers, thermal paper rolls, and everyday essentials delivered nationwide.',
  alternates: {
    canonical: 'https://qarvan.pk/about',
  },
  openGraph: {
    type: 'website',
    url: 'https://qarvan.pk/about',
    title: 'About Us | QARVAN',
    description: 'Learn about QARVAN Pakistan — smart gadgets, mini thermal printers, thermal paper rolls, and everyday essentials delivered nationwide.',
    images: [{ url: '/logo/03-square-dark.png', width: 2000, height: 2000, alt: 'About QARVAN' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About Us | QARVAN',
    description: 'Learn about QARVAN Pakistan — smart gadgets, mini thermal printers, thermal paper rolls, and everyday essentials delivered nationwide.',
    images: ['/logo/03-square-dark.png'],
  },
};

export default function AboutLayout({ children }) {
  return children;
}

