export const CANONICAL_BASE = 'https://qarvan.pk';

export const STORE_INFO = {
  name: 'QARVAN',
  url: CANONICAL_BASE,
  logo: `${CANONICAL_BASE}/logo/03-square-dark.png`,
  phoneDisplay: '0308 9134302',
  phoneIntl: '+92-308-9134302',
  email: 'malikusmanhaider0346@gmail.com',
  streetAddress: 'Rehmat Plaza, Pakistan Town Phase 2',
  city: 'Islamabad',
  postalCode: '45720',
  country: 'PK',
};

export function canonicalUrl(path = '') {
  if (!path || path === '/') return CANONICAL_BASE;
  return `${CANONICAL_BASE}${path.startsWith('/') ? path : `/${path}`}`;
}

export function sanitizeBrand(text) {
  if (typeof text !== 'string') return text;
  return text.replace(/rolls\s*point/gi, 'QARVAN');
}

export const CATEGORY_SEO = {
  'mini-printer': {
    title: 'Mini Printer Price in Pakistan - Bluetooth Pocket | QARVAN',
    description: 'Buy mini pocket thermal printer in Pakistan at QARVAN. Wireless Bluetooth inkless printing for notes, labels & stickers. Flat Rs.250 shipping & COD available.',
    introHeading: 'Choosing a Mini Thermal Printer in Pakistan',
    introParagraphs: [
      'A pocket thermal printer is built for students, teachers, small online sellers, and parents looking for a quick way to print study notes, diagrams, QR codes, to-do lists, and labels without buying expensive ink cartridges. Because it uses direct thermal heat on special paper rolls, running costs stay low and maintenance is simple.',
      'Before ordering, check three practical specs: print resolution (203 DPI keeps text and study diagrams sharp), battery capacity (1000 mAh handles multiple rolls on a single Micro-USB charge), and paper compatibility (standard 57mm × 30mm or 57mm × 25mm thermal and sticker rolls are easy to restock in Pakistan). Also confirm Bluetooth connectivity works smoothly with your Android or iOS companion app.',
      'At QARVAN, every printer is checked before dispatch from Islamabad and includes thermal starter rolls so you can print right out of the box. Delivery is a flat Rs. 250 nationwide across Pakistan within 2–4 working days. You can pay via Advance Payment (JazzCash, Easypaisa, or Bank Transfer) with no extra fee, or Cash on Delivery with a 6% COD handling charge. Damaged or defective items qualify for our 7-day replacement and return policy.',
    ],
    faqs: [
      {
        q: 'What is the mini printer price in Pakistan at QARVAN?',
        a: 'Our Pocket Inkless Mini Thermal Printer bundle (including 3 thermal rolls) is priced at Rs. 2,999 in Pakistan. Delivery is a flat Rs. 250 nationwide.',
      },
      {
        q: 'How long does delivery take across Pakistan?',
        a: 'Orders are dispatched within 24 hours of confirmation from Islamabad and usually arrive in 2–4 working days across major cities and towns in Pakistan.',
      },
      {
        q: 'Is Cash on Delivery (COD) available for mini printers?',
        a: 'Yes, Cash on Delivery is available nationwide with a 6% COD handling fee. You can also save that fee by choosing Advance Payment via JazzCash, Easypaisa, or Bank Transfer.',
      },
      {
        q: 'What is the return policy if my printer arrives damaged?',
        a: 'We offer a 7-day replacement or return window for damaged, defective, or wrong items. Share an unboxing photo or short video on WhatsApp within 48 hours of delivery so we can resolve it quickly.',
      },
    ],
  },
  'mini-fan': {
    title: 'Mini Fan Price in Pakistan - Rechargeable USB Fan | QARVAN',
    description: 'Buy rechargeable mini fan in Pakistan at QARVAN. Portable USB handheld cooling fan with quiet airflow & phone stand. Flat Rs.250 shipping & COD available.',
    introHeading: 'What to Look for in a Portable Mini Fan',
    introParagraphs: [
      'A rechargeable handheld fan is a practical everyday carry for commuters, students, office workers, and travelers dealing with Pakistan’s warm summers or brief power outages. Compact pocket sizing makes it easy to slip into a handbag, school backpack, or desk drawer without adding bulk.',
      'When comparing options, pay attention to charging convenience, noise level, and build quality. USB charging lets you top up the battery from a power bank, laptop, car charger, or wall adapter. An ultra-quiet motor keeps classrooms and workspaces comfortable, while a sturdy ABS body and detachable hanging rope make outdoor carrying easier. A built-in phone holder base adds handy desk functionality for hands-free calls or videos.',
      'QARVAN inspects each fan before dispatch from Islamabad so you receive working airflow and charging cables out of the box. Nationwide shipping is a flat Rs. 250 with 2–4 working days delivery across Pakistan. Pay with Advance Payment (no extra fee) or Cash on Delivery (+6% COD handling fee). If an item arrives damaged or faulty, our 7-day return and replacement policy covers you.',
    ],
    faqs: [
      {
        q: 'What is the rechargeable mini fan price in Pakistan?',
        a: 'Our portable USB rechargeable handheld mini fan (with phone holder base and hanging rope) is Rs. 599 in Pakistan, plus flat Rs. 250 nationwide shipping.',
      },
      {
        q: 'How long does it take to deliver my mini fan?',
        a: 'We dispatch orders within 24 hours after confirmation. Standard courier delivery across Pakistan takes 2–4 working days.',
      },
      {
        q: 'Can I pay Cash on Delivery for mini fans?',
        a: 'Yes, Cash on Delivery is available across Pakistan with a 6% COD fee. Advance Payment via JazzCash, Easypaisa, or Bank Transfer has zero extra charge.',
      },
      {
        q: 'What if the fan is defective on arrival?',
        a: 'You can request a return or replacement within 7 days of delivery. Send a quick photo or unboxing video on WhatsApp within 48 hours of receiving your parcel.',
      },
    ],
  },
  'party-items': {
    title: 'Party Items Price in Pakistan - Bendy Straws Pack | QARVAN',
    description: 'Buy colorful bendy party straws & event supplies in Pakistan at QARVAN. Food-grade flexible straws for birthdays & cafes. Flat Rs.250 shipping & COD available.',
    introHeading: 'Buying Guide for Party Supplies & Flexible Straws',
    introParagraphs: [
      'Whether you are planning a child’s birthday party, family BBQ, school event, Eid gathering, picnic, or stocking a small juice bar or cafe, simple table essentials make serving easier and cleaner. Colorful flexible drinking straws help prevent spills for kids while adding a cheerful touch to cold drinks, milkshakes, smoothies, mocktails, and iced tea.',
      'Before choosing a pack, check material safety, length, and pack quantity. Always look for food-grade, BPA-free, odorless plastic that stays firm in chilled beverages without cracking at the bendable accordion joint. A stretchable length around 20–21 cm works comfortably with standard disposable cups, tall glasses, and mason jars. Selecting the right pack size—50, 100, or 200 pieces—helps keep event budgets predictable.',
      'All orders at QARVAN ship nationwide from Islamabad for a flat Rs. 250 delivery charge, reaching most cities in 2–4 working days. Choose Advance Payment (JazzCash, Easypaisa, or Bank Transfer) with no extra fee, or Cash on Delivery with a 6% COD handling charge. If your pack arrives damaged or incorrect, our 7-day replacement and return policy ensures a hassle-free fix.',
    ],
    faqs: [
      {
        q: 'What is the price of 50pcs colorful bendy straws in Pakistan?',
        a: 'A 50pcs pack of colorful bendy party straws is Rs. 250 at QARVAN, with larger 100pcs (Rs. 450) and 200pcs (Rs. 899) value packs also available.',
      },
      {
        q: 'How fast is delivery for party items?',
        a: 'Orders dispatch within 24 hours of confirmation from Islamabad and are delivered across Pakistan within 2–4 working days for a flat Rs. 250 fee.',
      },
      {
        q: 'Is Cash on Delivery available on party supplies?',
        a: 'Yes, Cash on Delivery is available nationwide (+6% COD handling fee). Advance Payment via JazzCash, Easypaisa, or Bank Transfer carries no extra fee.',
      },
      {
        q: 'Can I return damaged or wrong party items?',
        a: 'Yes, we offer a 7-day return and replacement window for damaged or wrong items. Contact us on WhatsApp with a photo within 48 hours of delivery.',
      },
    ],
  },
  'thermal-rolls': {
    title: 'Thermal Rolls Price in Pakistan - 57mm Paper Roll | QARVAN',
    description: 'Buy 57mm thermal rolls in Pakistan at QARVAN. Jam-free white paper rolls for mini printers, kids cameras & POS receipts. Flat Rs.250 shipping & COD available.',
    introHeading: 'How to Choose the Right 57mm Thermal Paper Rolls',
    introParagraphs: [
      'Thermal paper rolls are designed for pocket Bluetooth mini printers, kids instant-print cameras, small retail receipts, and delivery order machines such as Food Panda style POS printers. Because the heat-sensitive coating produces text directly from the print head, there is no ink, ribbon, or toner to replace.',
      'Before ordering refills, confirm your printer’s exact paper width and roll fit. Most compact pocket printers and portable receipt devices take 57mm wide thermal paper. Look for smooth, jam-free white paper that feeds evenly without leaving heavy dust inside the printer head, and choose a multi-roll bundle (3, 6, 10, 15, or 20 rolls) if you print notes, stickers, or receipts daily so you get better value per roll.',
      'QARVAN stocks quality-checked 57mm thermal rolls in Islamabad and dispatches orders within 24 hours. Delivery takes 2–4 working days anywhere in Pakistan at a flat Rs. 250 shipping rate. You may pay via Advance Payment (no extra fee) or Cash on Delivery (+6% COD handling fee). Unused, unopened packs damaged in transit or sent incorrectly are covered by our 7-day return and replacement policy.',
    ],
    faqs: [
      {
        q: 'What is the 57mm thermal paper roll price in Pakistan?',
        a: 'Single 57mm mini thermal printer paper rolls start at Rs. 99 at QARVAN. Multi-roll packs (3, 6, 10, 15, and 20 rolls) are available for lower per-roll cost.',
      },
      {
        q: 'How long does thermal roll delivery take?',
        a: 'Orders ship within 24 hours of confirmation from Islamabad and usually arrive within 2–4 working days anywhere in Pakistan. Flat shipping is Rs. 250.',
      },
      {
        q: 'Do you accept Cash on Delivery for thermal rolls?',
        a: 'Yes, Cash on Delivery is available across Pakistan with a 6% COD handling fee. Advance Payment via JazzCash, Easypaisa, or Bank Transfer has zero extra fee.',
      },
      {
        q: 'What is the return policy on paper rolls?',
        a: 'Unused rolls in original packaging can be returned or replaced within 7 days if damaged or incorrect. Just share a photo on WhatsApp within 48 hours of delivery.',
      },
    ],
  },
  'tools-accessories': {
    title: 'Watch Link Remover Tool Price in Pakistan | Buy | QARVAN',
    description: 'Buy watch band link remover tool in Pakistan at QARVAN. Adjust metal watch straps at home with spare pins included. Flat Rs.250 shipping & COD available.',
    introHeading: 'Resizing Metal Watch Straps Safely at Home',
    introParagraphs: [
      'A watch band link remover tool is made for watch owners, gift buyers, and small repair setups who want to adjust metal bracelet straps cleanly at home instead of visiting a shop for every resize. With steady hand pressure, it pushes out strap pins in seconds without slipping or scratching finished links.',
      'When picking a watch strap adjuster, check platform width compatibility, build material, and spare pin availability. An adjustable base that accommodates watch bands up to 23mm covers most everyday men’s and women’s metal straps. Durable alloy or stainless steel construction keeps the pusher pin aligned straight through stiff links, and having spare pins in the package ensures you can keep using the tool even if a thin pin bends on a tight bracelet.',
      'At QARVAN, every tool is checked before dispatch from Islamabad so all parts and spare pins are included. Nationwide shipping across Pakistan is a flat Rs. 250 with 2–4 working days courier delivery. Pay through Advance Payment (JazzCash, Easypaisa, or Bank Transfer) with no extra charge, or Cash on Delivery (+6% COD fee). Damaged or missing-item parcels are backed by our 7-day replacement and return policy.',
    ],
    faqs: [
      {
        q: 'What is the watch band link remover tool price in Pakistan?',
        a: 'Our Watch Band Link Remover Tool (with spare pins included) is Rs. 249 in Pakistan, plus flat Rs. 250 nationwide shipping.',
      },
      {
        q: 'How many days does delivery take in Pakistan?',
        a: 'Orders are dispatched within 24 hours from Islamabad and normally deliver within 2–4 working days across Pakistan.',
      },
      {
        q: 'Can I order the watch tool with Cash on Delivery?',
        a: 'Yes, Cash on Delivery is available nationwide with a 6% COD handling fee. You can also pay via Advance Payment with zero extra fee.',
      },
      {
        q: 'What if the tool arrives broken or missing pins?',
        a: 'We offer a 7-day return or replacement policy for damaged, defective, or incomplete orders. Message us on WhatsApp with a photo within 48 hours of receiving your parcel.',
      },
    ],
  },
};

export const PRODUCT_SEO = {
  'pocket-inkless-mini-thermal-printer-bluetooth': {
    title: 'Pocket Mini Thermal Printer Bluetooth in Pakistan | QARVAN',
    description: 'Order pocket inkless mini thermal printer in Pakistan for Rs. 2,999. Bluetooth wireless, 203 DPI, 1000mAh battery. Flat Rs.250 shipping & COD available.',
  },
  'rechargeable-mini-fan-portable-handheld-usb-cooling': {
    title: 'Rechargeable Mini Fan USB Handheld in Pakistan | QARVAN',
    description: 'Buy rechargeable mini fan in Pakistan for Rs. 599. Quiet USB handheld fan with phone holder base & lanyard rope. Flat Rs.250 shipping & COD available.',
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

