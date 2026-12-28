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
import { GoogleAnalytics } from '@/components/GoogleAnalytics';
import { ScrollProgress } from '@/components/ScrollProgress';
import { CookieBanner } from '@/components/CookieBanner';
import { FloatingActions } from '@/components/FloatingActions';
import { UtmTracker } from '@/components/UtmTracker';
import { sanitizeSettingsObject } from '@/lib/seo';

const bricolage = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-bricolage', display: 'swap' });
const instrument = Instrument_Sans({ subsets: ['latin'], variable: '--font-instrument', display: 'swap' });
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-mono', display: 'swap' });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://qarvan.pk';

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Mini Printer, Thermal Rolls & Gadgets Pakistan | QARVAN',
  description: 'Shop pocket printers, 57mm thermal rolls, rechargeable fans & smart gadgets in Pakistan at QARVAN. Flat Rs. 250 shipping, COD & Advance Payment.',
  alternates: {
    types: {
      'application/rss+xml': 'https://qarvan.pk/feed.xml',
    },
  },
  openGraph: {
    type: 'website',
    siteName: 'QARVAN',
    url: 'https://qarvan.pk',
    title: 'Mini Printer, Thermal Rolls & Gadgets Pakistan | QARVAN',
    description: 'Shop mini printers, 57mm thermal rolls, mini fans & smart gadgets in Pakistan at QARVAN. Flat Rs. 250 shipping, Cash on Delivery & Advance Payment.',
    images: [{ url: '/logo/03-square-dark.png', width: 2000, height: 2000, alt: 'QARVAN' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mini Printer, Thermal Rolls & Gadgets Pakistan | QARVAN',
    description: 'Shop mini printers, 57mm thermal rolls, mini fans & smart gadgets in Pakistan at QARVAN. Flat Rs. 250 shipping & COD.',
    images: ['/logo/03-square-dark.png'],
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  other: {
    'business-profile-verification': 'a_WIJ284kdScN0vdLF0SqUKfhf1Gi7Hz37kbdNjbFt8',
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

    const hiddenSlugs = new Set(catsDocs.filter((c) => c.isPublished === false).map((c) => c.slug));
    const visibleProds = prodsDocs.filter((p) => !hiddenSlugs.has(p.category));

    const countMap = new Map();
    visibleProds.forEach((p) => {
      countMap.set(p.category, (countMap.get(p.category) || 0) + 1);
    });

    const categories = catsDocs
      .filter((c) => c.isPublished !== false)
      .map((c) => ({
        slug: c.slug,
        name: c.name,
        tagline: c.tagline || '',
        image: c.image || '',
        isPublished: true,
        count: countMap.get(c.slug) || 0,
      }));

    return {
      settings: settingsDoc ? sanitizeSettingsObject(JSON.parse(JSON.stringify(settingsDoc))) : {},
      categories: JSON.parse(JSON.stringify(categories)),
      products: JSON.parse(JSON.stringify(visibleProds)),
    };
  } catch {
    return { settings: {}, categories: [], products: [] };
  }
}

export default async function RootLayout({ children }) {
  const { settings, categories, products } = await getInitialStoreData();

  return (
    <html lang="en" suppressHydrationWarning className={`${bricolage.variable} ${instrument.variable} ${mono.variable}`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('qarvan_theme');if(t==='dark')document.documentElement.dataset.theme='dark';}catch(e){}`,
          }}
        />
      </head>
      <body>
        <a href="#app" className="skip-to-content">Skip to content</a>
        <GoogleAnalytics />
        <StoreProvider
          initialSettings={settings}
          initialCategories={categories}
          initialProducts={products}
        >
          <ScrollProgress />
          <UtmTracker />
          <Header />
          <main id="app" tabIndex={-1}>{children}</main>
          <Footer />
          <BagDrawer />
          <FloatingActions />
          <CookieBanner />
        </StoreProvider>
      </body>
    </html>
  );
}

