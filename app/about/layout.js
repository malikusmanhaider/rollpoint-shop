export const metadata = {
  title: 'About Us | RollsPoint',
  description: 'Learn about RollsPoint Pakistan — smart gadgets, mini thermal printers, thermal paper rolls, and everyday essentials delivered nationwide.',
  openGraph: {
    type: 'website',
    url: '/about',
    title: 'About Us | RollsPoint',
    description: 'Learn about RollsPoint Pakistan — smart gadgets, mini thermal printers, thermal paper rolls, and everyday essentials delivered nationwide.',
    images: [{ url: '/rolls-point-preview.jpg?v=4', width: 1200, height: 630, alt: 'About RollsPoint' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About Us | RollsPoint',
    description: 'Learn about RollsPoint Pakistan — smart gadgets, mini thermal printers, thermal paper rolls, and everyday essentials delivered nationwide.',
    images: ['/rolls-point-preview.jpg?v=4'],
  },
};

export default function AboutLayout({ children }) {
  return children;
}

