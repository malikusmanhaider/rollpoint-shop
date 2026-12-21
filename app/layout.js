import { Bricolage_Grotesque, IBM_Plex_Mono, Instrument_Sans } from 'next/font/google';
import './globals.css';
import { connectDB } from '@/lib/db';
import Setting from '@/lib/models/Setting';
import Category from '@/lib/models/Category';
import Product from '@/lib/models/Product';
import { StoreProvider } from '@/components/StoreContext';
import { Header } from '@/components/Header';
import { BagDrawer } from '@/components/BagDrawer';
import { Footer } from '@/components/Footer';

const bricolage = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-bricolage', display: 'swap' });
const instrument = Instrument_Sans({ subsets: ['latin'], variable: '--font-instrument', display: 'swap' });
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-mono', display: 'swap' });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://rollspoint.onrender.com';

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: 'QARVAN — Mini Printer, Thermal Rolls & Smart Gadgets in Pakistan',
  description: 'QARVAN — Mini printers, thermal rolls, quality gadgets, everyday essentials and workspace gear delivered across Pakistan. Flat Rs. 250 shipping, Cash on Delivery & Advance Payment.',
  openGraph: {
    type: 'website',
    siteName: 'QARVAN',
    url: siteUrl,
    title: 'QARVAN — Mini Printer, Thermal Rolls & Smart Gadgets in Pakistan',
    description: 'Mini printers, thermal rolls, quality gadgets and everyday essentials delivered across Pakistan. Flat Rs. 250 shipping.',
    images: [{ url: '/logo/03-square-dark.png', width: 2000, height: 2000, alt: 'QARVAN' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'QARVAN — Mini Printer, Thermal Rolls & Smart Gadgets in Pakistan',
    description: 'Mini printers, thermal rolls, quality gadgets and everyday essentials delivered across Pakistan.',
    images: ['/logo/03-square-dark.png'],
  },
  icons: {
    icon: '/logo/01-icon-dark.png',
    apple: '/logo/01-icon-dark.png',
  },
};

export const dynamic = 'force-dynamic';

async function getInitialStoreData() {
  try {
    await connectDB();
    const [settingsDoc, catsDocs, prodsDocs] = await Promise.all([
      Setting.findOne({ key: 'main_settings' }).lean(),
      Category.find().sort({ createdAt: 1 }).lean(),
      Product.find({ isPublished: true }).sort({ featured: -1, rating: -1, createdAt: -1 }).lean(),
    ]);

    const countMap = new Map();
    prodsDocs.forEach((p) => {
      countMap.set(p.category, (countMap.get(p.category) || 0) + 1);
    });

    const categories = catsDocs.map((c) => ({
      slug: c.slug,
      name: c.name,
      tagline: c.tagline || '',
      image: c.image || '',
      count: countMap.get(c.slug) || 0,
    }));

    return {
      settings: settingsDoc ? JSON.parse(JSON.stringify(settingsDoc)) : {},
      categories: JSON.parse(JSON.stringify(categories)),
      products: JSON.parse(JSON.stringify(prodsDocs)),
    };
  } catch {
    return { settings: {}, categories: [], products: [] };
  }
}

export default async function RootLayout({ children }) {
  const { settings, categories, products } = await getInitialStoreData();

  return (
    <html lang="en" suppressHydrationWarning className={`${bricolage.variable} ${instrument.variable} ${mono.variable}`}>
      <body>
        <StoreProvider
          initialSettings={settings}
          initialCategories={categories}
          initialProducts={products}
        >
          <Header />
          <main id="app">{children}</main>
          <Footer />
          <BagDrawer />
        </StoreProvider>
      </body>
    </html>
  );
}

