export const CANONICAL_BASE = 'https://qarvan.pk';

export const STORE_INFO = {
  name: 'QARVAN',
  url: CANONICAL_BASE,
  logo: `${CANONICAL_BASE}/logo/03-square-dark.png`,
  phoneDisplay: '0308 9134302',
  phoneIntl: '+92-308-9134302',
  email: 'malikusmanhaider0346@gmail.com',
  streetAddress: 'Rehmat Plaza, Main Road, Pakistan Town Phase 2',
  city: 'Islamabad',
  postalCode: '45720',
  country: 'PK',
  sameAs: [
    'https://www.facebook.com/61597983807463',
    'https://www.instagram.com/qarvan.pk',
    'https://www.youtube.com/@Qarvan-pk',
    'https://www.tiktok.com/@qarvanpk',
  ],
};

export function canonicalUrl(path = '') {
  if (!path || path === '/') return CANONICAL_BASE;
  return `${CANONICAL_BASE}${path.startsWith('/') ? path : `/${path}`}`;
}

export function sanitizeBrand(text) {
  if (typeof text !== 'string') return text;
  return text.replace(/rolls\s*point/gi, 'QARVAN');
}

export function sanitizeSettingsObject(settings) {
  if (!settings || typeof settings !== 'object') return settings;
  const clean = { ...settings };
  if (typeof clean.websiteName === 'string' && /rolls\s*point/i.test(clean.websiteName)) {
    clean.websiteName = 'QARVAN';
  }
  for (const key of ['footerAboutText', 'heroSubtitle']) {
    if (typeof clean[key] === 'string') {
      clean[key] = clean[key].replace(/\s*\(\+6%[^)]*\)/g, '');
    }
  }
  if (typeof clean.footerAboutText === 'string' && /rolls\s*point/i.test(clean.footerAboutText)) {
    clean.footerAboutText = 'QARVAN supplies mini printers, thermal rolls and smart gadgets across Pakistan — dispatched within 24 hours with Cash on Delivery or Advance Payment.';
  }
  return clean;
}

export const CATEGORY_SEO = {
  'mini-printer': {
    title: 'Mini Printer Price in Pakistan | Bluetooth Pocket | QARVAN',
    h1: 'Mini Printer Price in Pakistan',
    description: 'Check mini printer price in Pakistan at QARVAN. Inkless pocket bluetooth thermal printer + 3 rolls for Rs.2,899. Flat Rs.250 delivery & COD available.',
    introHeading: 'Mini Printer Price in Pakistan — Buying Guide',
    introParagraphs: [
      'If you are checking the mini printer price in pakistan for study notes, office reminders, shopping lists, or daily receipts, a compact thermal printer keeps printing simple and low-cost. At QARVAN, our portable thermal printer bundle is priced at Rs. 2,899 and includes 3 plain white thermal rolls so you can start printing right out of the box.',
      'This inkless pocket printer works as a wireless bluetooth thermal printer that pairs with Android and iOS phones in seconds — no ink cartridges, ribbon, or toner needed. Whether you call it a pocket printer, a mini bluetooth printer, or a small thermal printer for shop use and quick QR codes, check the practical specs before ordering: 203 DPI sharp print resolution, 1000 mAh rechargeable battery with Micro-USB charging, and standard 57mm plain white thermal paper compatibility. If you are comparing thermal printer price in pakistan or mini photo printer price in pakistan for black-and-white notes and simple photos, direct thermal printing keeps ongoing roll refills affordable.',
      'Every mini printer is checked before dispatch from Islamabad. Delivery is a flat Rs. 250 nationwide across Pakistan in 2–4 working days. You can pay via Cash on Delivery (+6% COD fee) or Advance Payment (JazzCash, Easypaisa, or Bank Transfer) with no extra fee. Damaged or defective items are covered by our 7-day replacement policy.',
    ],
    faqs: [
      {
        q: 'What is the mini printer price in pakistan at QARVAN?',
        a: 'The mini printer price in pakistan at QARVAN is Rs. 2,899, including the pocket printer and 3 plain white thermal rolls. Delivery is a flat Rs. 250 across Pakistan.',
      },
      {
        q: 'Is this a bluetooth thermal printer or does it need ink?',
        a: 'It is an inkless pocket printer with Bluetooth connectivity for Android and iOS. Because it uses direct thermal printing on plain white 57mm rolls, it needs no ink or toner.',
      },
      {
        q: 'Can I use this portable thermal printer as a thermal printer for shop receipts?',
        a: 'Yes, it prints crisp black-and-white text, lists, QR codes, and simple receipts on 57mm plain white thermal paper rolls, making it handy for students, homes, and small shops.',
      },
      {
        q: 'How does COD, Advance Payment, and 7-day replacement work?',
        a: 'Cash on Delivery adds a 6% COD fee, while Advance Payment via JazzCash, Easypaisa, or Bank Transfer has no extra fee. Delivery takes 2–4 working days, and damaged or defective printers qualify for 7-day replacement.',
      },
    ],
  },
  'thermal-rolls': {
    title: 'Thermal Rolls Price in Pakistan - 57mm Paper Roll | QARVAN',
    description: 'Check mini printer paper roll price in Pakistan at QARVAN. Plain white 57mm thermal paper rolls from Rs.99 (1–20 packs). Flat Rs.250 shipping & COD.',
    introHeading: '57mm Thermal Paper Roll Price in Pakistan — Buying Guide',
    introParagraphs: [
      'When comparing the mini printer paper roll price in Pakistan, check both paper quality and pack value. At QARVAN, our thermal roll price in Pakistan starts at Rs. 99 for a single roll, with multi-roll bundles available in packs of 3 (Rs. 310), 6 (Rs. 499), 10 (Rs. 899), 15 (Rs. 1,399), and 20 rolls (Rs. 1,699) so regular users pay less per roll.',
      'These are plain white 57mm thermal paper rolls — smooth, jam-free heat-sensitive paper designed for crisp black-and-white output without ink or toner. They fit most pocket mini printers, kids instant-print cameras, mini Bluetooth printers, and compact 57mm POS or receipt printers. Before ordering, confirm your device accepts standard 57mm wide plain white rolls for clean, even feeding.',
      'Every order ships from Islamabad with a flat Rs. 250 delivery charge anywhere in Pakistan, typically arriving in 2–4 working days. You can pay through Cash on Delivery (+6% COD handling fee) or Advance Payment (JazzCash, Easypaisa, or Bank Transfer) with zero extra fee. Unused packs that arrive damaged or incorrect qualify for our 7-day replacement policy.',
    ],
    faqs: [
      {
        q: 'What is the mini printer paper roll price in Pakistan at QARVAN?',
        a: 'The mini printer paper roll price in Pakistan is Rs. 99 for 1 plain white 57mm roll. Multi-roll packs are available in 3 rolls (Rs. 310), 6 rolls (Rs. 499), 10 rolls (Rs. 899), 15 rolls (Rs. 1,399), and 20 rolls (Rs. 1,699).',
      },
      {
        q: 'What is the 57mm thermal paper roll price in Pakistan for bulk orders?',
        a: 'Our 10-roll pack is Rs. 899, 15-roll pack is Rs. 1,399, and 20-roll pack is Rs. 1,699. Shipping remains a flat Rs. 250 nationwide across Pakistan.',
      },
      {
        q: 'Are these plain white thermal rolls compatible with mini printers?',
        a: 'Yes, these are plain white 57mm thermal paper rolls made for pocket Bluetooth mini printers, kids instant cameras, and compact 57mm POS receipt printers. No ink or toner is required.',
      },
      {
        q: 'Do you offer Cash on Delivery and 7-day replacement on thermal rolls?',
        a: 'Yes. Cash on Delivery is available nationwide (+6% COD fee) alongside free Advance Payment, with 2–4 working days delivery. Damaged or wrong orders are covered by our 7-day replacement policy.',
      },
    ],
  },
  'mini-fan': {
    title: 'Mini Fan Price in Pakistan - Rechargeable USB Fan | QARVAN',
    description: 'Check mini handheld fan price in Pakistan at QARVAN. Rechargeable mini fan & portable USB fan for Rs.449 with phone stand. Flat Rs.250 shipping & COD.',
    introHeading: 'Mini Handheld Fan Price in Pakistan — Buying Guide',
    introParagraphs: [
      'Searching for a reliable mini handheld fan price in Pakistan for summer commutes, study sessions, office desks, or travel? At QARVAN, our rechargeable mini fan is priced at Rs. 449 and combines compact pocket portability with steady, quiet airflow.',
      'A practical portable USB fan should be easy to charge anywhere and comfortable to hold for long stretches. This model charges via USB using a power bank, laptop, car charger, or wall adapter, runs on a low-noise motor suited for classrooms and workspaces, and uses a durable ABS body. It also comes with a built-in phone holder base for desk use and a soft hanging lanyard rope for carrying outdoors.',
      'Each fan is tested before dispatch from Islamabad so airflow and charging cables are verified prior to packing. Nationwide delivery across Pakistan is a flat Rs. 250 within 2–4 working days. Choose Cash on Delivery (+6% COD handling fee) or Advance Payment (JazzCash, Easypaisa, or Bank Transfer) with no extra charge. Faulty or damaged parcels qualify for our 7-day replacement policy.',
    ],
    faqs: [
      {
        q: 'What is the mini handheld fan price in Pakistan at QARVAN?',
        a: 'The mini handheld fan price in Pakistan at QARVAN is Rs. 449, including the built-in phone holder base, USB charging cable, and hanging lanyard rope. Delivery is a flat Rs. 250 nationwide.',
      },
      {
        q: 'How do I charge this rechargeable mini fan?',
        a: 'It charges with any standard USB port — including power banks, laptops, car chargers, or mobile adapters — taking approximately 1.5 to 2 hours.',
      },
      {
        q: 'How fast is delivery and is Cash on Delivery available?',
        a: 'Orders ship within 24 hours from Islamabad and arrive in 2–4 working days across Pakistan. Cash on Delivery is available (+6% fee), or choose Advance Payment with no extra fee.',
      },
      {
        q: 'What is the replacement policy on this portable USB fan?',
        a: 'You have a 7-day replacement or return window if your fan arrives damaged or defective. Send an unboxing photo or short video on WhatsApp within 48 hours of delivery.',
      },
    ],
  },
  'party-items': {
    title: 'Party Items Price in Pakistan - Bendy Straws Pack | QARVAN',
    description: 'Check bendy straws price in Pakistan at QARVAN. Colorful drinking straws for parties (50 pcs Rs.250, 100 pcs Rs.450). Flat Rs.250 shipping & COD.',
    introHeading: 'Bendy Straws Price in Pakistan — Party Buying Guide',
    introParagraphs: [
      'When checking the bendy straws price in Pakistan for birthdays, family BBQs, school events, Eid gatherings, or small cafes, choosing food-safe quality and the right pack size matters most. At QARVAN, our colorful drinking straws come in 50 pcs (Rs. 250), 100 pcs (Rs. 450), and 200 pcs (Rs. 899) packs so you can order just what your event needs.',
      'These flexible accordion straws are made from 100% food-grade, BPA-free, odorless plastic in assorted neon colors (pink, blue, green, yellow, and orange). Measuring about 20–21 cm with a stretchable bendable section, they work cleanly with disposable cups, tall glasses, milkshakes, smoothies, mocktails, and iced drinks — making them easy to use when you need party straws buy online Pakistan.',
      'Orders dispatch within 24 hours from Islamabad with flat Rs. 250 delivery anywhere in Pakistan, reaching most cities in 2–4 working days. You can pay via Cash on Delivery (+6% COD handling fee) or Advance Payment (JazzCash, Easypaisa, or Bank Transfer) with zero extra fee. Damaged or wrong packs qualify for our 7-day replacement policy.',
    ],
    faqs: [
      {
        q: 'What is the bendy straws price in Pakistan at QARVAN?',
        a: 'The bendy straws price in Pakistan at QARVAN is Rs. 250 for 50 pcs, Rs. 450 for 100 pcs, and Rs. 899 for 200 pcs, plus flat Rs. 250 delivery across Pakistan.',
      },
      {
        q: 'Are these colorful drinking straws safe for kids and cold drinks?',
        a: 'Yes, they are made from food-grade, BPA-free, odorless plastic and are suitable for juices, milkshakes, smoothies, mocktails, and soft drinks.',
      },
      {
        q: 'Can I get party straws buy online Pakistan with Cash on Delivery?',
        a: 'Yes, you can order online from anywhere in Pakistan with Cash on Delivery (+6% COD fee) or Advance Payment (no extra fee). Delivery takes 2–4 working days.',
      },
      {
        q: 'What is the return policy if my party straws pack arrives damaged?',
        a: 'We offer a 7-day replacement or return window for damaged or incorrect orders. Message us on WhatsApp with a photo within 48 hours of receiving your parcel.',
      },
    ],
  },
};

export const PRODUCT_SEO = {
  'pocket-inkless-mini-thermal-printer-bluetooth': {
    title: 'Mini Printer Price in Pakistan - Pocket Thermal | QARVAN',
    description: 'Mini printer price in Pakistan is Rs.2,899 (+3 rolls) at QARVAN. Portable bluetooth thermal printer for notes & shop receipts. Flat Rs.250 delivery & COD.',
    displayName: 'Mini Printer Price in Pakistan — Pocket Bluetooth Thermal Printer (3 Rolls)',
    shortDescription: 'Check the mini printer price in pakistan: Rs. 2,899 including 3 plain white thermal rolls. Portable inkless pocket printer with Bluetooth for Android & iOS.',
    fullDescription: [
      'Looking for the mini printer price in pakistan? At QARVAN, this portable thermal printer bundle is Rs. 2,899 and includes 3 plain white thermal rolls so you can print notes, lists, and quick receipts right away.',
      'This inkless pocket printer connects wirelessly as a mini bluetooth printer to both Android and iOS devices via the companion app. Because it is a direct thermal printer, it needs zero ink cartridges, ribbon, or toner — just load standard 57mm plain white thermal paper rolls. Students, home organizers, and small businesses comparing thermal printer price in pakistan or mini photo printer price in pakistan appreciate its sharp 203 DPI output and 1000 mAh rechargeable battery.',
      'Whether you need a handy pocket printer for study notes or a compact bluetooth thermal printer for shop QR codes and simple memos, delivery is a flat Rs. 250 anywhere in Pakistan (2–4 working days). Pay via Advance Payment or Cash on Delivery, backed by our 7-day replacement policy for damaged or defective items.',
    ].join('\n\n'),
  },
  'rechargeable-mini-fan-portable-handheld-usb-cooling': {
    title: 'Rechargeable Mini Fan USB Handheld in Pakistan | QARVAN',
    description: 'Buy rechargeable mini fan in Pakistan for Rs. 449. Quiet USB handheld fan with phone holder base & lanyard rope. Flat Rs.250 shipping & COD available.',
  },
  '50pcs-colorful-bendy-straws-flexible-drinking-party-straws': {
    title: '50pcs Colorful Bendy Party Straws Online Pakistan | QARVAN',
    description: 'Buy 50pcs colorful bendy straws in Pakistan for Rs. 250. Food-grade flexible drinking straws for parties & drinks. Flat Rs.250 shipping & COD available.',
    displayName: '50pcs Colorful Bendy Party Straws (Flexible)',
  },
  '57mm-mini-thermal-printer-paper-roll': {
    title: '57mm Mini Thermal Printer Paper Roll - Pakistan | QARVAN',
    description: 'Order 57mm mini thermal printer paper roll from Rs. 99 in Pakistan. Smooth inkless jam-free rolls for pocket printers. Flat Rs.250 shipping & COD.',
  },
  'watch-wrist-bracelet-watch-band-link-slit-strap-remover-adjuster': {
    title: 'Watch Band Link Remover Tool Price in Pakistan | QARVAN',
    description: 'Adjust metal watch straps easily at home with this watch band link remover tool. Fits bands up to 23mm, spare pins included. Flat Rs.250 shipping & COD.',
    displayName: 'Watch Band Link Remover Tool (with Spare Pins)',
    shortDescription: 'Adjust metal watch straps easily at home without scratching your timepiece. Includes spare pins and fits bands up to 23mm wide.',
    fullDescription: [
      'Adjust the length of metal watch straps safely at home using this compact Watch Band Link Remover Tool. It lets you push out strap pins smoothly so your watch fits comfortably on any wrist size without needing a repair shop visit.',
      'Key Features:\n• Durable Build: Made from sturdy alloy and steel components for reliable repeated use.\n• Adjustable Platform: Supports metal watch bands up to 23mm wide.\n• Spare Pins Included: Comes with extra pusher pins for convenient long-term use.\n• Scratch-Safe Alignment: Holds the bracelet steady during pin removal to help protect your watch.',
      'Package Includes:\n1 × Watch Band Link Remover Tool\nSpare Pins',
    ].join('\n\n'),
  },
};

export function getProductDisplayName(product) {
  if (!product) return '';
  return PRODUCT_SEO[product.slug]?.displayName || product.name;
}

export function getProductShortDescription(product) {
  if (!product) return '';
  return PRODUCT_SEO[product.slug]?.shortDescription || product.shortDescription || '';
}

export function getProductFullDescription(product) {
  if (!product) return '';
  return PRODUCT_SEO[product.slug]?.fullDescription || product.description || product.shortDescription || '';
}

export function buildOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: STORE_INFO.name,
    url: STORE_INFO.url,
    logo: STORE_INFO.logo,
    email: STORE_INFO.email,
    telephone: STORE_INFO.phoneIntl,
    sameAs: STORE_INFO.sameAs,
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: STORE_INFO.phoneIntl,
      contactType: 'customer service',
      areaServed: 'PK',
      availableLanguage: ['English', 'Urdu'],
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: STORE_INFO.streetAddress,
      addressLocality: STORE_INFO.city,
      postalCode: STORE_INFO.postalCode,
      addressCountry: STORE_INFO.country,
    },
  };
}

export function buildWebSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: STORE_INFO.name,
    url: STORE_INFO.url,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${CANONICAL_BASE}/search?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildBreadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : canonicalUrl(item.url),
    })),
  };
}

export function buildProductSchema(product, reviews = []) {
  const displayName = getProductDisplayName(product);
  const url = canonicalUrl(`/product/${product.slug}`);
  const description = PRODUCT_SEO[product.slug]?.description
    || getProductShortDescription(product)
    || getProductFullDescription(product).replace(/\n+/g, ' ').slice(0, 160);
  const images = Array.isArray(product.images) && product.images.length > 0
    ? product.images
    : [STORE_INFO.logo];

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: displayName,
    image: images,
    description,
    sku: product.id || product.slug,
    mpn: product.slug,
    url,
    brand: {
      '@type': 'Brand',
      name: 'QARVAN',
    },
    author: {
      '@type': 'Organization',
      name: 'QARVAN',
      url: CANONICAL_BASE,
    },
    ...(product.createdAt ? { datePublished: new Date(product.createdAt).toISOString() } : {}),
    ...(product.updatedAt ? { dateModified: new Date(product.updatedAt).toISOString() } : {}),
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: 'PKR',
      price: Number(product.price),
      availability: Number(product.stock) > 0
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: {
        '@type': 'Organization',
        name: 'QARVAN',
      },
    },
  };

  if (Array.isArray(reviews) && reviews.length > 0) {
    const valid = reviews.filter((r) => typeof r.rating === 'number' && r.rating >= 1 && r.rating <= 5);
    if (valid.length > 0) {
      const avg = valid.reduce((sum, r) => sum + r.rating, 0) / valid.length;
      schema.aggregateRating = {
        '@type': 'AggregateRating',
        ratingValue: Math.round(avg * 10) / 10,
        reviewCount: valid.length,
        bestRating: 5,
        worstRating: 1,
      };
    }
  }

  return schema;
}

export function buildFaqSchema(faqs = []) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.a,
      },
    })),
  };
}

export function buildCollectionPageSchema({ name, url, description, datePublished, dateModified }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    url: url.startsWith('http') ? url : canonicalUrl(url),
    ...(description ? { description } : {}),
    author: {
      '@type': 'Organization',
      name: 'QARVAN',
      url: CANONICAL_BASE,
    },
    publisher: {
      '@type': 'Organization',
      name: 'QARVAN',
      url: CANONICAL_BASE,
    },
    ...(datePublished ? { datePublished: new Date(datePublished).toISOString() } : {}),
    ...(dateModified ? { dateModified: new Date(dateModified).toISOString() } : {}),
  };
}
