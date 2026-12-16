# Rolls Point — Next.js Migration Plan

> **Status:** Plan approved — **code abhi START NAHI hua. Pehle backup, phir tumhari ijazat par build.**
> **Design wohi purana rahega. Database wohi MongoDB Atlas rahega. Code meri ijazat ke baghair change nahi hoga.**

- **Date:** 13 Dec 2026
- **Purana project:** `C:\Users\Admin\Desktop\MY ECOMMERCE WEBSITE` — **READ-ONLY reference. Zero changes.**
- **Naya project:** `E:\Downloads\My Projects\Fantastic Website\Rolls Point on next.js` — yahan sab kuch banega.

---

## 1. Migration KUN? — 6 wajuhat (SEO aur Security focus)

### 1. Google mein har page alag nahi aa raha
Abhi website **hash routing** par hai — har link mein `#/` aata hai (`#/product/x`). Google ko saare pages **ek hi page** lagte hain, is liye products alag alag search mein nahi aate.
**Next.js mein:** har product ka saaf apna link hoga — `/product/mini-printer` — aur har page Google mein **alag index** hoga.

### 2. Sitemap kaam nahi kar raha
Abhi `/sitemap.xml` kholo to sirf homepage aa jata hai — asal sitemap nahi banta.
**Next.js mein:** `sitemap.xml` aur `robots.txt` **asal files** banenge (har naya product khud include hoga). Google ko saare pages ka pata chal jayega.

### 3. Har page ka apna title aur description
Abhi saare pages ka ek hi title hai.
**Next.js mein:** har product page ka apna **title, meta description aur share preview** hoga. WhatsApp par link bhejo to product ki photo aur naam sahi aayega (bot-detect wala purana hack ki zaroorat khatam).

### 4. Speed
Next.js pages **server se tayyar ho kar** aate hain (SSR) — website tez khulti hai. Tez website Google mein upar aati hai aur customer rukta hai.

### 5. Impressions aa rahi hain — waqt sahi hai
Search Console mein **11 December se impressions** aa rahi hain — Google website dekh raha hai. Ab agar pages saaf links ke saath index hon to **clicks aur orders barh sakte hain**.

### 6. Security — admin panel server-side mehfooz
Abhi admin panel ka UI bina login ke browser mein khul jata hai (sirf data JWT ke peeche hai).
**Next.js mein:** `middleware.js` **server-side check** lagayega — bina valid login ke `/admin` page load hi nahi hoga aur admin API data mehfooz rahega.

> **Summary:** *"Hum RollsPoint ko Next.js par is liye le ja rahe hain taake har product ka saaf link ho, Google mein har page alag index ho, sitemap asal kaam kare, speed tez ho, aur admin panel server-side mehfooz ho."*

---

## 2. Purana system — jo abhi hai (summary, sab preserve hoga)

### Frontend (vanilla JS SPA)
| Route | Page |
|---|---|
| `#/` | Home — hero banner slider (autoplay + swipe), trust strip (4 USP), categories grid, featured rail, deal banner, 3-step guide |
| `#/shop` | All products — sidebar filters (categories + in-stock), sort (featured / price low-high / high-low / rating / newest) |
| `#/category/:slug` | Category listing |
| `#/search?q=&sort=` | Search results |
| `#/product/:slug` | PDP — image gallery, variations (Daraz style), stock indicator, reviews, related products, mobile sticky bar |
| `#/order/:id` | Order form (COD) + live receipt + WhatsApp confirmation |
| `#/about` | About & Contact + FAQ |
| `#/admin` | Admin panel (lazy-loaded) |

### Admin panel — 6 tabs
1. **Dashboard** — 6 stat cards + recent orders
2. **Products** — CRUD, specs builder, variations builder, multi-image upload (drag reorder), inline stock edit, publish toggle
3. **Categories** — CRUD + delete options (shift ya delete)
4. **Orders** — search, status filter (Pending/Confirmed/Shipped/Delivered/Cancelled), inline status changer, WhatsApp link
5. **Reviews** — moderation (approve/reject/delete) + auto rating recalculation
6. **Theme & Settings** — 40+ fields: brand, WhatsApp, shipping, hero/banners, USPs, deal banner, colors (live pickers), admin password change

### Backend — 35 API endpoints (sab same rahenge)
- **Auth:** login · me · profile · change-password · stats
- **Products:** list · by slug · by id · admin/all · create · update · delete · publish · stock
- **Categories:** list · create · update · delete (shift/delete)
- **Orders:** create (public) · list · detail · track · status · delete
- **Reviews:** create (public) · by product · admin/all · status · delete
- **Settings:** get · put
- **Uploads:** single · multiple · status · **health**

### Database (Mongo Atlas) — 6 models, same schemas
**Product** (id `rp-NNN`, slug, price, oldPrice, discount, images, specs, variations, stock, rating, reviewCount, featured, isPublished) · **Category** · **Order** (`ORD-YYYYMMDD-NNNN`, snapshot, 5 statuses) · **Review** (pending/approved/rejected) · **Setting** (`main_settings`, 45+ fields) · **Admin** (bcrypt)

### Business rules (exactly preserve)
- Flat shipping `Rs. 330` (settings se) · order ID format same · WhatsApp message **server** par banta hai
- Reviews pehle `pending`; approve par rating/reviewCount auto-recalculate
- JWT 7 din (`Authorization: Bearer`), Cloudinary uploads (`rollpoint/products`, 10MB, images)
- Client par Cloudinary `f_auto,q_auto,w_,c_limit` transforms — same

### Design system (pixel-identical)
- **Fonts:** Bricolage Grotesque · Instrument Sans · IBM Plex Mono
- **Colors:** `--paper #F6F2E9`, `--ink #221B10`, `--accent #D14A0E` + 24 CSS variables
- **Icons:** Lucide · **CSS:** `main.css` (2,134 lines) + `admin.css` (566) — **as-is copy, no rewrite**

---

## 3. Naya architecture — decisions

| Decision | Choice | Wajah |
|---|---|---|
| Framework | **Next.js 15, App Router** | SSR + real routes + sitemap — 6 wajuhat ka solution |
| Language | **JavaScript (JSX)** | Purana code bhi JS; simple |
| Styling | **Wahi CSS as-is** | Design 100% same, zero drift |
| Backend | **API Route Handlers** (same project) | Ek project, ek deploy, same DB |
| Database | **Same MongoDB Atlas** | Data shared — migration zero |
| Rendering | Server Components (data) + Client Components (interactivity) | SEO + speed |
| Fonts | `next/font` (same 3 families) | Self-hosted = tez |
| Images | Plain `<img>` (same markup) | CSS as-is = identical rendering guarantee |
| Caching | Next cache tags + `revalidateTag` | Serverless-safe invalidation |
| **Admin guard** | **`middleware.js` server-side** (naya) | Bina login `/admin` load nahi hoga — security improvement |
| memoryStore | Hata diya | Seed script dev mein |
| Auto-seed at boot | Manual `npm run seed` | Data kabhi galti se reset nahi |

---

## 4. Folder structure (naya project)

```
Rolls Point on next.js/
├── PLAN.md · README.md · .gitignore
├── package.json               ← next, react, mongoose, jsonwebtoken, bcryptjs, cloudinary, lucide-react
├── next.config.mjs            ← Cloudinary/picsum hosts, compression
├── .env.local                 ← secrets (tum bharo gi)
├── middleware.js              ← SERVER-SIDE admin guard (/admin + admin APIs)
│
├── app/
│   ├── layout.js              ← shell: fonts, globals.css, SettingsProvider, Header/Footer/Drawer/BottomBar
│   ├── globals.css            ← purani main.css AS-IS
│   ├── page.js                ← HOME
│   ├── shop/page.js · category/[slug]/page.js · search/page.js
│   ├── product/[slug]/page.js ← PDP + generateMetadata (REAL title/description/OG)
│   ├── order/[id]/page.js · about/page.js · admin/page.js (lazy) · not-found.js
│   ├── sitemap.js · robots.js ← ASAL sitemap.xml + robots.txt (Google ke liye)
│   └── api/                   ← 35 endpoints, same paths + same response shapes
│       ├── health/ · auth/(login|me|profile|change-password|stats)
│       ├── products/(route|[slug]|id/[id]|admin/all|[id]/publish|[id]/stock)
│       │   categories/(route|[slug])
│       ├── orders/(route|[id]|[id]/status|track/[orderId])
│       ├── reviews/(route|product/[slug]|admin/all|[id]|[id]/status)
│       ├── settings/ · upload/(route|multiple|status)
│
├── components/
│   ├── shell/      Topbar, Masthead(+search), Drawer, MobileBottomBar, Footer
│   ├── home/       HeroBannerSlider, TrustStrip, CategoryGrid, FeaturedRail, DealBanner, Steps
│   ├── product/    ProductCard, Gallery, VariationPicker, ReviewsSection, StickyBuyBar, RelatedRail
│   ├── order/      OrderForm, Receipt, OrderSuccess
│   ├── admin/      AdminShell, LoginGate, 6 Tabs, Modal, ImageUploader, SpecBuilder, VariationBuilder
│   └── ui/         Stars, Toast, Skeleton, SectionHead, Breadcrumbs
│
├── lib/
│   ├── db.js (cached connection) · models/ (6, verbatim) · auth.js
│   ├── orderId.js · whatsapp.js (exact template) · settings.js · cacheTags.js · format.js
│
├── public/                    ← favicon, logo GIF, OG images (purane se copy)
├── scripts/seed.js            ← manual seed (idempotent)
└── test-api.js                ← 22 assertions, port 3000
```

---

## 5. Purana → Naya mapping

| Purana | Naya | Faayda (tumhari wajah #) |
|---|---|---|
| Hash routes `#/product/x` | Real paths `/product/x` | **#1** — har page Google mein alag index |
| Sitemap nahi (homepage redirect) | `sitemap.js` + `robots.js` real files | **#2** — Google ko saare pages milenge |
| Ek title sab pages ka | `generateMetadata` har page par | **#3** — WhatsApp/FB preview sahi photo + naam |
| Client-side render | SSR pages | **#4** — tez load, better ranking |
| Admin UI bina login khulta hai | `middleware.js` server-side guard | **#6** — panel + data mehfooz |
| Bot-detect OG hack | Real SSR meta (hack khatam) | Simple + reliable |
| Gzip monkey-patch / in-memory cache | Next built-ins + cache tags | Tez + clean |
| memoryStore + auto-seed | Seed script | Data safe |
| Multer + local `/uploads` | `formData()` + Cloudinary primary | Serverless-safe |

**Bilkul SAME (zero farq):** API paths + shapes + status codes · CSS files · fonts/colors/icons · WhatsApp order template · order ID format · admin flows + localStorage keys (`rp_admin_token`) · review moderation + rating recalc · Cloudinary folder/URLs · client `rp_cache_*` SWR caching + skeletons.

---

## 6. Phases — kaam kaise hoga

### Phase 0 — BACKUP (sab se pehle) 🔒
Code touch karne se **pehle**:
1. **Code backup:** purane project folder ki zip copy — `MY ECOMMERCE WEBSITE — BACKUP 13-12-2026.zip` (node_modules ke baghair, taake zip chhota ho). Koi cheez overwrite/delete nahi hogi — sirf copy.
2. **Database backup (Atlas):** products/orders/settings ka export — `mongodump` connection string se (ya Atlas UI / MongoDB Compass export). Main command bana dunga, tum connection string se chala dene ya Atlas export kar dene (free cluster par Atlas UI export sab se aasan hai).
3. Backup confirm hone ke baad hi Phase 1 shuru hogi.

### Phase 1 — Scaffold
`create-next-app` (JS, App Router, no Tailwind/TS) · deps install · `next.config.mjs` · `.env.example` · purani CSS + static assets copy (BOM strip).

### Phase 2 — Data layer
`lib/db.js` (globalThis-cached connection) · 6 models verbatim (discount hook, bcrypt hook, rating recalc — sab same) · `auth.js` · `orderId.js` · `whatsapp.js` · `settings.js` · `cacheTags.js` · `format.js`.

### Phase 3 — API (35 route handlers)
Same paths, same `{ok:true/false}` envelope, same validation messages, same `Cache-Control` headers, same cache invalidation rules. Upload: `formData()`, 10MB, Cloudinary `upload_stream` → `rollpoint/products`.

### Phase 4 — Storefront (pixel-identical)
Shell (topbar, sticky header + search + suggestions, drawer, mobile dock, footer + Admin link) · SettingsProvider (`--accent`/`--ink` override, `rp_cache_*`) · Home (slider, trust, categories, featured, deal, steps) · Listing (filters + sort) · PDP (gallery, variations, stock, reviews, related, sticky bar) · Order form + receipt + WhatsApp auto-open (600ms) · About · 404 · skeletons · scroll-reveal · **hash-link redirect shim** (`#/product/x` → `/product/x` — purane shared links na tootain).

### Phase 5 — Admin panel + Security
`/admin` (dynamic import) · login gate · 6 tabs (Dashboard, Products, Categories, Orders, Reviews, Settings — saare builders/pickers) · **`middleware.js`:** login par httpOnly cookie set hogi, middleware `/admin` par verify karega — bina login panel load nahi hoga. API Bearer support same rahega.

### Phase 6 — SEO
Metadata (title template + har page ka apna) · OG/Twitter images · JSON-LD · **`sitemap.js`** (saare products/categories auto) · `robots.js` · purana `#/` shim.

### Phase 7 — Seed + Tests + Docs
`scripts/seed.js` (manual, idempotent) · `test-api.js` port (22 assertions) · naya `README.md` (setup + deploy).

---

## 7. Env vars (`.env.local` — same names)

| Var | Kaam |
|---|---|
| `MONGODB_URI` | Atlas connection string (same DB) |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | Admin auth |
| `DEFAULT_ADMIN_NAME/EMAIL/PASSWORD` | Sirf seed (admin maujood ho to naya nahi banega) |
| `WHATSAPP_NUMBER`, `WHATSAPP_INTL` | Order confirmation |
| `STORE_*`, `GOOGLE_MAPS_URL`, `FLAT_SHIPPING_RATE` | Seed defaults |
| `CLOUDINARY_CLOUD_NAME/API_KEY/API_SECRET` | Uploads |
| `NEXT_PUBLIC_SITE_URL` | **(naya)** canonical/OG URLs |

---

## 8. Verification checklist

1. ✅ Backup complete (code zip + DB export)
2. ✅ `npm run seed` → Atlas mein data
3. ✅ `npm run dev` → localhost:3000, **22/22 tests PASS**
4. ✅ Har page browser check — purani site se side-by-side compare (design identical)
5. ✅ Admin: login → saare tabs → CRUD → settings + colors
6. ✅ `/admin` **bina login khula to nahi** (middleware check)
7. ✅ Order end-to-end: form → DB + stock decrement → WhatsApp message match
8. ✅ `/sitemap.xml` + `/robots.txt` asal content dikhayen
9. ✅ `/product/<slug>` ka **apna title/description** page source mein — WhatsApp preview sahi
10. ✅ `npm run build` clean pass
11. ✅ Deploy ke baad: Search Console mein naya sitemap submit, pages ka alag alag index hona

---

## 9. Purane bugs — default mein FIX NAHI (faithful port)

1. Review ka text PDP par show nahi hota (sirf naam/date/stars)
2. `variationPrice` client se trust hota hai
3. Order ke baad ~60s tak stock cache stale
4. 3 jagah "Rs. 330" hard-coded
5. Admin edit par keywords collapse / images clear nahi hotin
6. Public order-tracking PII return karta hai
7. JSON-LD search target galat — **yeh ek fix ho jayega** (trivial)

---

## 10. Deployment (baad mein)

- **Dev:** `npm run dev` → http://localhost:3000
- **Production (recommended):** Vercel (GitHub connect + env vars)
- **Alternative:** Render (`next build` + `next start`)
- **DB:** same Atlas — koi migration nahi; purana Render site tab tak chalta rahega jab tak tum khud switch na karo

---

## 11. Rules

1. Purana project: **sirf read** — koi change nahi
2. **Backup pehle** (Phase 0) — code aur DB dono
3. Naya code sirf naye folder mein
4. **Code meri ijazat ke baghair change nahi hoga** — har phase ke baad review
5. Secrets tumhe khud `.env.local` mein dalne hain (`.env.example` main bana dunga)
6. Admin login: Atlas ka maujooda account

---

*Yeh plan tumhare 6 wajuhat wale point ke mutabiq banaya gaya hai. Koi code nahi likha gaya — jab tum kaho, Phase 0 (backup) se start hoga.*
