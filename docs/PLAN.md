# Project Plan — Qabas & Hajar (قبس وحجر)

Bilingual (Arabic default, English) e-commerce storefront and 3D/AR product launch experience for a fictional contemporary architectural furniture and lighting showroom based in Amman, Jordan.

---

## 1. Goal and Client Persona

- **Brand Name:** **Qabas & Hajar** / **قَبَس وحجر** (*"Ember & Stone"* — verified unused by any existing brand in Jordan or globally).
- **Showroom Persona (Fictional):** An Amman-based architectural furniture and lighting gallery located in Abdoun, specializing in solid oak and walnut seating, honed stone and marble tables, modular timber-and-steel storage, and sculptural ambient luminaires.
- **Target Audience:** Homeowners, interior architects, and design-conscious buyers across Jordan (primarily Amman, Irbid, Aqaba, and Zarqa) browsing predominantly on iPhone Safari and Android Chrome, who want to inspect material craftsmanship in 3D, check scale in their room via AR, verify delivery fees by governorate in JOD, and place an order seamlessly in Arabic or English.
- **Primary Objective:** Deliver a mobile-first, showroom-grade launch experience that achieves Lighthouse ≥ 90 (Accessibility ≥ 95) on non-3D pages, pairs crisp studio-consistent 3D renders with on-demand WebGL/AR inspection, and runs 100% statically at $0 hosting cost.

---

## 2. Engineering, Localization & Quality Standards

- **Static-First Architecture:** `output: 'export'` Next.js App Router bundle deployable at $0 to Cloudflare Pages or Netlify, with client-side persistence (`localStorage` via Zustand) and zero backend or billing dependencies.
- **Arabic RTL & Jordan Localization:** `next-intl` `[locale]` routing (`ar` default, `en` secondary), `dir="rtl"` / `dir="ltr"`, logical CSS properties (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`), directional icon mirroring, `Intl.NumberFormat` JOD formatting (3 decimals), `+962` validation, WhatsApp CTA, all 12 Jordanian governorates, and `hreflang` SEO links.
- **Mobile iOS & Android UX:** `viewport-fit=cover`, `min-h-svh`/`dvh`, 16px+ inputs to prevent iOS zoom, 44×44px minimum tap targets, safe-area sticky bottom Add-to-Cart bar, bottom-sheet mobile filters, touch-friendly controls, WebKit (`Mobile Safari` + `Mobile Safari small`) and `Mobile Chrome` Playwright suites, plus real-device hardware verification.
- **Architectural Design System:** Gallery Plaster + Basalt Ink + Smoked Bronze aesthetic with distinct gallery proportions and zero generic template patterns.
- **Performance & Lazy 3D:** `fetchpriority="high"` LCP delivery, poster-first on-demand `<model-viewer>` loading, strict Draco+WebP GLB byte budgets, WebP studio & lifestyle assets, and zero-CLS rendering.
- **WCAG 2.2 AA Accessibility:** Verified ≥ 4.5:1 text contrast, keyboard-operable 3D orbit/zoom controls, toggleable dimension hotspots, focus trapping in dialogs/drawers, and `prefers-reduced-motion` support.
- **SEO & Quality:** Static `sitemap.xml`, `robots.txt`, JSON-LD `Product` schema, ESLint/TypeScript/Prettier checks, Playwright E2E coverage, and Lighthouse targets ≥ 90 (≥ 95 Accessibility) on non-3D pages.
---

## 3. Pages and User Flows

All routes live under `/[locale]` (`ar` default, `en` secondary), with `/` performing a static redirect to `/ar/`. Every page includes a visible **Demo Mode / وضع تجريبي** banner and footer credit (`Made by: Hayderov` / `المصمم و المطور: حيدروف`, `Powered by Poly Haven`, and `Photos via Pixabay`).

1. **Home (`/[locale]/`):**
   - **Hero (Showroom Spotlight):** Full-bleed `min-h-svh` architectural gallery plinth featuring the flagship piece (`mid_century_lounge_chair` studio poster with `fetchpriority="high"` — zero WebGL/GLB on initial load), a scroll-driven subtle framing shift (`transform`/`opacity` only), and an interactive material/angle preview selector.
   - **Featured Collections:** Curated entry points into Seating, Tables, Storage, and Lighting.
   - **Signature Trio / Editorial Split:** Asymmetric gallery layout highlighting new releases with quick-add and swatch preview.
   - **Craftsmanship & Materiality:** Story of Amman limestone, kiln-dried walnut/oak, and patinated bronze paired with local Pixabay interior/artisan photography.
   - **Lifestyle Rooms Gallery:** Horizontal snap-scrolling lookbook on mobile / asymmetric grid on desktop showing pieces in warm living spaces.
   - **Newsletter Signup (Mock):** Email validation + instant persisted demo confirmation.
2. **Catalog (`/[locale]/catalog/`):**
   - Instant bilingual search input (16px+ font size).
   - Filters (desktop inline rail, mobile **bottom sheet** via Drawer/Sheet): Category (Seating, Tables, Storage, Lighting), Price Range (JOD), Material (Oak/Walnut, Stone/Marble, Leather, Brass/Steel), Color Family, In Stock Only.
   - Sort dropdown (Featured, Price: Low to High, Price: High to Low, Newest).
   - Product Cards: Studio WebP thumbnail matching the selected swatch, interactive **color/finish swatches** on the card that swap the card image immediately, Wishlist heart toggle, Compare toggle (up to 3 items), Quick View modal button, and direct link to Product Detail.
   - Sticky floating **Compare Tray** when ≥ 1 product is selected for comparison.
3. **Product Detail (`/[locale]/products/[slug]/`):**
   - **3D & Poster Stage:** High-res studio WebP poster displays immediately (`CLS = 0`). `<model-viewer>` lazy-loads ONLY on user tap (*"Inspect in 3D"*) or when scrolled into view (`IntersectionObserver`), falling back cleanly to a multi-angle/studio poster gallery when WebGL is unavailable.
   - **Accessible RTL-aware 3D Controls:** Rotate left/right, tilt up/down, zoom in/out, reset camera, auto-rotate toggle (off by default under `prefers-reduced-motion`), and toggleable **dimension hotspots** (Width / Depth / Height in cm) with an accompanying tabular spec summary.
   - **AR Launch ("View in your room"):** Native `<model-viewer ar ar-modes="webxr scene-viewer quick-look">` button supporting Android Scene Viewer / WebXR and iOS Quick Look (with clear notice if desktop/non-AR browser).
   - **Finish & Color Variants:** Updates selected SKU, price (if tiered), poster image, and live 3D material `baseColorFactor`/roughness.
   - **Governorate Delivery Estimator:** Select any of Jordan's 12 governorates to view exact shipping fee in JOD (3 decimals), free-shipping threshold eligibility, and estimated delivery window.
   - **Specs, Seeded Bilingual Reviews, Recently Viewed (persisted), and Related Products.**
   - **Mobile Sticky Bottom Add-to-Cart Bar** with `pb-[env(safe-area-inset-bottom)]`.
4. **Global Cart Drawer:**
   - Mirrored direction (`start`/`end` logical positioning: opens from left in RTL Arabic, right in LTR English).
   - Free-shipping progress bar (threshold `250.000 JOD`, flowing RTL in Arabic).
   - Mock promo code field (e.g., `QABAS10` for 10% off, `AMMAN15` for 15% off), quantity `-` / `+` buttons (≥ 44×44px), item removal, JOD 3-decimal totals, persisted in Zustand + `localStorage`.
5. **Checkout (`/[locale]/checkout/`):**
   - Strictly marked **Demo Mode** at every step; **zero card number/CVV/expiry inputs anywhere**.
   - 4-step RTL/LTR stepper:
     1. *Contact:* Name, Email, `+962` Mobile Phone validation (accepts `+962 7[789]XXXXXXX` and `07[789]XXXXXXX`).
     2. *Address:* Jordanian Governorate (12 governorates), Area/Neighborhood (e.g. Abdoun, Sweifieh, Jabal Amman, Khalda, Dabouq, etc.), Street & Building/Apartment.
     3. *Delivery:* Standard Courier vs. White-Glove Room Placement & Assembly (Amman & major hubs), live JOD calculation.
     4. *Payment (Demo Only):* Cash on Delivery, CliQ-style Bank Transfer (displays alias `QABAS.SHOWROOM.DEMO`, dynamically generated reference code e.g. `QH-CLIQ-XXXX`, and copy button), plus **"Pay by Card (Demo)"** trigger opening an explicit Test-Mode confirmation panel (no card fields).
6. **Order Confirmation (`/[locale]/order-confirmation/`):**
   - Reads the confirmed order from Zustand/`localStorage`, displays generated Order ID, payment method/CliQ reference, governorate ETA, itemized JOD summary, and a **Print Receipt** button styled with `@media print`.
7. **Wishlist (`/[locale]/wishlist/`):** Persisted saved pieces with one-tap Move to Cart or Remove.
8. **Compare (`/[locale]/compare/`):** Side-by-side table/cards for up to 3 products (dimensions, weight, materials, finishes, warranty, delivery fee, JOD price).
9. **About (`/[locale]/about/`):** Showroom narrative, Jordanian stone/timber craft principles, Abdoun gallery hours.
10. **Delivery & Returns (`/[locale]/delivery-returns/`):** Governorate rate table in JOD, white-glove delivery details, 14-day return & 2-year structural warranty policy.
11. **Contact (`/[locale]/contact/`):** Primary WhatsApp CTA (`https://wa.me/962790000000?text=...`), fake placeholder phone (`+962 79 000 0000`, explicitly labeled demo number), Abdoun showroom details, and mock inquiry form.

---

## 4. Features (Must-Have vs Nice-to-Have)

### Must-Have
- Full Arabic (default, RTL) and English (LTR) localization via `next-intl` static export (`ar` + `en` identical JSON keys, `hreflang` alternates).
- JOD pricing formatted via `Intl.NumberFormat` with 3 decimal places (`0.000 JOD` / `٠٫٠٠٠ د.أ` using Latin digits `numberingSystem: 'latn'`).
- 16 coherent 3D products across Seating (4), Tables (4), Storage (4), and Lighting (4), optimized with `gltf-transform` within strict size budgets.
- Uniform offline studio thumbnail/poster generation using one shared Poly Haven studio HDRI (`studio_small_09`) and fixed turntable camera rig for all products and color variants.
- ~20 downloaded Pixabay lifestyle/interior photos stored locally in the repo (zero hotlinking, zero runtime API calls), documented in `ASSETS.md`.
- Poster-first / lazy-loaded `<model-viewer>` with AR (`scene-viewer` / `webxr` / `quick-look`), keyboard orbit/zoom controls, dimension hotspots, finish variants, and non-WebGL poster fallback.
- Catalog filtering, sorting, instant search, swatch image swapping, Quick View, Wishlist, Compare (max 3), Persistent Cart Drawer with free-shipping progress bar & promo code.
- Multi-step Checkout (`+962` validation, Jordan governorates, COD, CliQ reference code, demo card button with zero card fields) + printable Order Confirmation.
- About, Delivery & Returns, Contact (with WhatsApp primary CTA).
- Mobile-first UX: sticky safe-area Add-to-Cart bar, bottom-sheet filters, 44px+ tap targets, 16px+ inputs, zero horizontal overflow down to 320px.
- Playwright suite covering Mobile Safari, Mobile Safari small (320px), Mobile Chrome, and Desktop Chrome + main user purchase & language-switch flow.

### Nice-to-Have
- Interactive dimension unit toggle (`cm` / `mm`) inside the Product Detail 3D inspector.
- "Recently Viewed" rail persisted in `localStorage` on Product Detail pages.
- Quick-copy button for the CliQ reference code and printable receipt QR/order badge.

---

## 5. Design Direction

- **Mood & Identity:** **Architectural Quiet Luxury — Showroom Gallery.** Rather than generic warm-cream editorial furniture templates or glossy dark luxury sites, the interface behaves like a sunlit limestone gallery in Abdoun: generous negative space, crisp structural pedestals, unadorned typographic restraint, and photography/3D renders treated as sculptural exhibition pieces.
- **Anti-Cliché Safeguards (distinct from café, tourism, real estate, and dashboard demos):**
  - No warm coffee-cream (`#F4F1EA`) + terracotta (`#D97757`) pairing.
  - No tracked-out ALL-CAPS eyebrow tags above headings, no `'A · B · C'` middle-dot strings, no `'WORD — fragment'` labels, and no `'→'` arrows appended to buttons.
  - No uniform SaaS card grids with soft grey box-shadows. Products sit on matte architectural plinths (`#ECEAE4`) with subtle hairline framing and zero drop-shadow clutter.
- **Color Palette (Named Tokens):**
  - **Gallery Plaster (`#F6F5F2`)** — primary page ground (cool honed limestone neutral).
  - **Exhibition Plinth (`#ECEAE4`)** — recessed studio backdrop behind 3D renders and product thumbnails.
  - **Pure Chalk (`#FFFFFF`)** — elevated drawers, sheets, and specification panels.
  - **Basalt Ink (`#191918`)** — primary headings and body text (> 15:1 contrast on `#F6F5F2`).
  - **Warm Slate (`#5A5854`)** — secondary captions and technical specs (> 6.5:1 contrast on `#F6F5F2`).
  - **Limestone Hairline (`#DDD9D0`)** — 1px architectural dividers and border rules.
  - **Smoked Bronze (`#7D5A2B` primary / `#5E421D` hover)** — single material-inspired accent color derived from patinated brass lighting and oiled walnut (≥ 5.4:1 contrast with `#FFFFFF` button text).
  - **Showroom Timber (`#26221E`)** — dark architectural stage strip for Craftsmanship / Hero accents.
- **Typography (Bilingual Pairing via `next/font/google`):**
  - **Latin Display:** `Tenor Sans` (weight 400) — wide-proportioned gallery titling with crisp geometric balance.
  - **Latin UI & Body:** `Plus Jakarta Sans` (weights 400, 500, 600) — clean architectural legibility for prices, dimensions, specs, and checkout forms.
  - **Arabic Display & Body:** `IBM Plex Sans Arabic` (weights 400, 500, 600, 700) — contemporary architectural Naskh geometry matching the clean precision of the Latin pair.
  - **Script Rules:** Arabic body uses increased line-height (`1.75` vs `1.55` Latin), zero `letter-spacing`, zero `uppercase` transforms, and `dir="ltr"` / `<bdi>` around JOD numerals, SKUs, and `+962` phone numbers.
- **Layout & Alignment:**
  - Logical start-aligned editorial headings (`text-start`) paired with asymmetric 12-column exhibition splits (large studio visual occupying 7 columns, specifications/controls anchored cleanly in 5 columns).
  - Catalog uses clean 2-column (mobile/tablet) and 3-column (desktop) gallery pedestals with generous `24px–32px` gutters.
- **Motion Rules (Motion library):**
  - Single orchestrated hero reveal on page load (short opacity/translateY settle, 450ms `cubic-bezier(0.22, 1, 0.36, 1)`), plus a **scroll-driven hero plinth framing transition** using `useScroll` + `useTransform` strictly on GPU `transform` and `opacity` (stable `min-h-svh` container so mobile browser bar resizing never causes jumpiness).
  - Interactive response motion (cart drawer slide, mobile filter sheet, swatch transitions, variant feedback) uses snappy 220ms–280ms transitions.
  - No repetitive scroll-reveal fade-ups on every section or heavy blur filters.
  - Global `prefers-reduced-motion` check disables scroll parallax, auto-rotate in 3D, and non-essential transitions.

---

## 6. Asset Strategy (Poly Haven 3D/HDRI + Pixabay + Studio Renderer)

### 6.1 Poly Haven Public API Compliance
- Inspected `https://polyhaven.com/llms.txt`, `https://api.polyhaven.com/api-docs/swagger.json`, and `https://github.com/Poly-Haven/Public-API/blob/master/ToS.md` prior to scripting.
- All download scripts will call `https://api.polyhaven.com` (never scraping `polyhaven.com` HTML) with a descriptive `User-Agent: QabasHajarShowroomDemo/1.0 (+https://github.com/hayderov)` header.
- Assets are CC0 once downloaded; the site footer and `README.md` include **"Powered by Poly Haven"** with a link to `https://polyhaven.com`, and `ASSETS.md` documents every slug, title, author, and license.

### 6.2 Poly Haven Model Inventory & Lighting Coherence Analysis
Querying `/assets?t=models` (522 models total: 85 furniture, 34 seating, 30 lighting, 27 table, 16 shelves) shows:

**13 Cohesive Contemporary Poly Haven Models Verified:**
- **Seating (4):**
  1. `mid_century_lounge_chair` (*Mid Century Lounge Chair*, Kuutti Siitonen — walnut shell & leather cushions)
  2. `modern_arm_chair_01` (*Modern Arm Chair 01*, Vibrant Nordic — oak frame & black leather)
  3. `dining_chair_02` (*Dining Chair 02*, James Ray Cock — tufted leather & dark wood legs)
  4. `Ottoman_01` (*Ottoman 01*, Caspian Fortune — tiered leather ottoman)
- **Tables (4):**
  5. `coffee_table_round_01` (*Coffee Table Round 01*, Ulan Cabanilla — white marble & matte metal)
  6. `modern_coffee_table_01` (*Modern Coffee Table 01*, Amin — textured stone & warm wood inlay)
  7. `modern_coffee_table_02` (*Modern Coffee Table 02*, Amin — dark stone & geometric wood inlay)
  8. `side_table_01` (*Side Table 01*, James Ray Cock — minimalist warm oak two-shelf side table)
- **Storage (4):**
  9. `modern_wooden_cabinet` (*Modern Wooden Cabinet*, Patrik Pangerl — dark frame & slatted wood doors)
  10. `drawer_cabinet` (*Drawer Cabinet*, Ulan Cabanilla — warm wood drawers & slim steel frame)
  11. `steel_frame_shelves_03` (*Steel Frame Shelves 03*, Ulan Cabanilla — steel frame, wood shelves & 3 drawers)
  12. `wooden_display_shelves_01` (*Wooden Display Shelves 01*, James Ray Cock — modern 9-cubby display shelving)
- **Lighting (1 contemporary match in catalog):**
  13. `modern_ceiling_lamp_01` (*Modern Ceiling Lamp 01*, James Ray Cock — frosted glass globe & brushed metal pendant)

**Coherence Gap & Proposed Fallback (Required Review Item):**
- **Finding:** Poly Haven's remaining 29 `lighting` models do not form a cohesive contemporary interior luminaire line—they consist of Victorian/Gothic ornate chandeliers (`Chandelier_01`, `Chandelier_02`, `Chandelier_03`, `lantern_chandelier_01`), weathered workshop/warehouse fixtures (`desk_lamp_arm_01`, `hanging_industrial_lamp`, `industrial_wall_lamp`, `industrial_pipe_lamp`, `industrial_wall_sconce`), antique lanterns/candles (`brass_diya_lantern`, `brass_candleholders`, `Lantern_01`), or exterior/utility lamps (`street_lamp_01`, `flood_lights`, `lightbulb_01`).
- **Proposed Primary Fallback (Recommended):** Pair the **13 contemporary Poly Haven models** above with **3 bespoke contemporary architectural luminaires** generated cleanly via a deterministic build script (`scripts/build-lighting-models.mjs`) textured with **Poly Haven CC0 PBR materials** (brushed brass/bronze, honed travertine/marble, opal frosted glass):
  14. `qabas_arc_floor_lamp` — Smoked-bronze arched floor lamp with travertine plinth base and warm opal globe.
  15. `ajloun_stone_table_lamp` — Honed limestone cylinder base with spun-bronze dome shade.
  16. `noor_linear_pendant` — Linear brushed-bronze architectural dining suspension with diffused opal glass bar.
  *(Result: 16 cohesive contemporary models, 4 per category, 100% CC0, consistent scale and PBR quality.)*
- **Alternative Pure-Poly-Haven Option (if zero procedural GLBs are desired):** Use 16 Poly Haven slugs (`steel_frame_shelves_01` + `modern_ceiling_lamp_01` + `desk_lamp_arm_01` + `industrial_wall_sconce` + `Chandelier_02` — or `brass_diya_lantern`) and frame the Lighting category as *Modern & Atelier Lighting*.

### 6.3 Shared HDRI & Studio Photo-Shoot Pipeline
- **Shared Studio HDRI:** Poly Haven `studio_small_09` (1K `.hdr` downloaded locally via API; Sergej Majboroda, CC0) — clean neutral architectural softbox illumination.
- **Optimization Pipeline (`scripts/optimize-models.mjs` using `@gltf-transform/cli`):**
  - Fetch `1k` glTF + textures from Poly Haven `/files/{slug}` API, pack into `.glb`, resize textures to max `1024×1024`, convert textures to WebP, deduplicate/prune, and compress geometry with **Meshopt** (or Draco).
  - **Per-Model Size Budget:** Target **≤ 800 KB** per optimized `.glb`; hard ceiling **≤ 1.5 MB** (verified automatically by script; any model exceeding 1.5 MB gets stepped down to `512px` textures or mesh simplification).
  - Total 16 GLBs remain cleanly isolated in `public/models/` and load strictly **on demand** (never on page load).
- **Consistent Thumbnail & Poster Generation (`scripts/render-studio-assets.mjs`):**
  - Runs headless Playwright + Three.js (using the exact same `studio_small_09` HDRI environment map, standardized key/rim fill, warm-plinth shadow catcher, and normalized bounding-sphere 3/4 camera angle + aspect ratio) across all 16 GLBs and all color/finish material presets (`baseColorFactor` / roughness tinting).
  - Outputs optimized WebP thumbnails (`640×800`, `< 45 KB` each) and high-res product posters (`1200×1500`, `< 110 KB` each) into `public/images/products/` so every catalog card, swatch swap, and 3D poster shares one seamless studio photo shoot.

### 6.4 Pixabay Lifestyle & Room Photography
- Read `PIXABAY_API_KEY` from local `.env` (never committed; `.env.example` provides the template; `.gitignore` ignores `.env*`, `cloudflare.txt`, and `pixabay api key.txt`).
- Script `scripts/fetch-pixabay.mjs` downloads ~20 curated architectural interior, living room, dining, wood joinery, and warm ambient lighting photographs (strictly `photo`, landscape/editorial proportions), optimizes them locally to WebP (`public/images/lifestyle/`), and writes full image ID, photographer, URL, and Pixabay Content License metadata to `ASSETS.md`. Zero Pixabay API calls or hotlinks at runtime.

---

## 7. Tech Stack

- **Next.js 15/16 (App Router, `output: 'export'`):** Static-first architecture producing a pure CDN-ready `out/` folder with zero server runtime cost.
- **TypeScript (`strict: true`):** End-to-end type safety across catalog data, variants, Zustand state, and `next-intl` message keys.
- **Tailwind CSS v4 + shadcn/ui:** Logical RTL/LTR styling (`ms-*`, `pe-*`, `start-*`), CSS variable design tokens, and accessible Radix-backed Drawer/Sheet/Dialog primitives.
- **`next-intl`:** Static `[locale]` (`ar` / `en`) localization with `setRequestLocale`, strict message parity, and `Intl.NumberFormat` currency/date support.
- **Zustand (`persist` middleware):** Lightweight `localStorage`-backed client state for cart, wishlist, compare list (max 3), recently viewed, and last placed demo order.
- **Motion (`motion/react`):** GPU-only (`transform` / `opacity`) hero scroll framing and micro-interactions with built-in `prefers-reduced-motion` support.
- **`@google/model-viewer`:** Dynamically imported client-only 3D & AR viewer supporting WebGL orbit, custom accessible controls, hotspots, iOS Quick Look, and Android Scene Viewer / WebXR.
- **`@gltf-transform/cli` + Three.js:** Build-time GLB packing, WebP texture compression, Meshopt/Draco optimization, and deterministic studio thumbnail rendering.
- **Playwright + Lighthouse CLI:** Cross-browser mobile (`Mobile Safari`, `Mobile Safari small` 320px, `Mobile Chrome`) and desktop verification.

---

## 8. Hosting and Data Plan

- **Static Export Verification:** `next.config.ts` sets `output: 'export'`, `images: { unoptimized: true }`, and `trailingSlash: true`. Zero route handlers, zero server actions, zero runtime middleware.
- **Deploy Target:** **Cloudflare Pages** free tier (`pnpm build` → `out/`). No Vercel Hobby usage.
- **Data Persistence:** Catalog, reviews, and Jordanian governorate shipping schedules live in strongly typed local TypeScript modules (`src/data/`). User cart, wishlist, compare selection, recently viewed items, newsletter status, and demo checkout orders persist purely in browser `localStorage` via Zustand behind a clean `src/lib/store/` layer.

---

## 9. Data Model

```ts
export type Locale = 'ar' | 'en';
export type CategoryId = 'seating' | 'tables' | 'storage' | 'lighting';
export type MaterialId = 'wood' | 'stone' | 'leather' | 'metal' | 'glass';

export interface LocalizedText {
  ar: string;
  en: string;
}

export interface ProductVariant {
  id: string;
  sku: string;
  name: LocalizedText;
  swatchHex: string;
  colorFamily: 'walnut' | 'oak' | 'charcoal' | 'stone' | 'cognac' | 'brass';
  posterSrc: string;        // e.g. /images/products/<slug>/<variant>-poster.webp
  thumbSrc: string;         // e.g. /images/products/<slug>/<variant>-thumb.webp
  materialColorHex: string; // applied to model-viewer primary material node
  roughnessFactor?: number;
  inStock: boolean;
  priceDeltaJod?: number;
}

export interface DimensionHotspot {
  id: string;
  axis: 'width' | 'depth' | 'height';
  label: LocalizedText;
  valueCm: number;
  position: string; // "x y z" in meters
  normal: string;   // "nx ny nz"
}

export interface Product {
  id: string;
  slug: string;
  polyHavenSlug?: string;
  name: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedText;
  category: CategoryId;
  materials: MaterialId[];
  priceJod: number;         // e.g. 485.000
  dimensionsCm: { width: number; depth: number; height: number };
  weightKg: number;
  leadTimeDays: { amman: number; governorates: number };
  warrantyYears: number;
  featured: boolean;
  isNew: boolean;
  modelSrc: string;         // /models/<slug>.glb
  modelSizeKb: number;
  arIosSrc?: string;        // optional USDZ if generated, else model-viewer quick-look
  hotspots: DimensionHotspot[];
  variants: ProductVariant[];
  specs: Array<{ label: LocalizedText; value: LocalizedText }>;
}

export interface GovernorateShipping {
  id: string;
  name: LocalizedText;
  standardFeeJod: number;
  whiteGloveFeeJod: number | null;
  etaDays: string;
}

export interface SeededReview {
  id: string;
  productSlug: string;
  author: LocalizedText;
  city: LocalizedText;
  rating: 4 | 5;
  dateIso: string;
  comment: LocalizedText;
}

export interface DemoOrder {
  orderNumber: string;
  createdAtIso: string;
  locale: Locale;
  items: Array<{
    productSlug: string;
    variantId: string;
    name: LocalizedText;
    variantName: LocalizedText;
    unitPriceJod: number;
    quantity: number;
  }>;
  subtotalJod: number;
  discountJod: number;
  promoCode?: string;
  shippingJod: number;
  totalJod: number;
  customer: { fullName: string; email: string; phone: string };
  address: { governorateId: string; area: string; street: string; notes?: string };
  deliveryMethod: 'standard' | 'white_glove';
  paymentMethod: 'cod' | 'cliq' | 'card_demo';
  cliqReference?: string;
}
```

---

## 10. Folder Structure

```text
Project5/
├── .env.example
├── .gitignore
├── ASSETS.md
├── README.md
├── next.config.ts
├── package.json
├── playwright.config.ts
├── docs/
│   └── PLAN.md
├── messages/
│   ├── ar.json
│   └── en.json
├── public/
│   ├── decoders/                   # self-hosted meshopt/draco decoders
│   ├── hdri/                       # studio_small_09_1k.hdr (build/runtime reference)
│   ├── images/
│   │   ├── lifestyle/              # ~20 local WebP photos from Pixabay
│   │   └── products/               # studio-rendered posters & swatch thumbs
│   ├── models/                     # <=1.5MB optimized .glb files
│   ├── robots.txt
│   └── sitemap.xml
├── scripts/
│   ├── fetch-polyhaven.mjs         # Poly Haven API fetcher (User-Agent compliant)
│   ├── build-lighting-models.mjs   # (if fallback selected) PBR lighting GLB builder
│   ├── optimize-models.mjs         # gltf-transform optimization + size budget check
│   ├── render-studio-assets.mjs    # consistent single-HDRI WebP thumbnail/poster renderer
│   ├── fetch-pixabay.mjs           # one-time Pixabay photo downloader & WebP converter
│   └── generate-sitemap.mjs        # static sitemap generator for /ar & /en routes
├── src/
│   ├── app/
│   │   ├── globals.css
│   │   ├── layout.tsx              # minimal root wrapper
│   │   ├── page.tsx                # static redirect to /ar/
│   │   └── [locale]/
│   │       ├── layout.tsx          # html lang/dir, fonts, NextIntlClientProvider, header/footer/cart
│   │       ├── page.tsx            # Home
│   │       ├── catalog/page.tsx
│   │       ├── products/[slug]/page.tsx
│   │       ├── checkout/page.tsx
│   │       ├── order-confirmation/page.tsx
│   │       ├── wishlist/page.tsx
│   │       ├── compare/page.tsx
│   │       ├── about/page.tsx
│   │       ├── delivery-returns/page.tsx
│   │       └── contact/page.tsx
│   ├── components/
│   │   ├── ui/                     # shadcn/ui primitives (RTL-safe)
│   │   ├── layout/                 # DemoBanner, Header, MobileNavDrawer, Footer, LanguageSwitcher
│   │   ├── cart/                   # CartDrawer, FreeShippingBar, PromoInput
│   │   ├── catalog/                # ProductCard, FilterPanel, FilterBottomSheet, QuickViewDialog
│   │   ├── product/                # LazyModelViewer, ViewerControls, VariantSelector, GovernorateEstimator, StickyAddToCartBar
│   │   ├── checkout/               # CheckoutStepper, JordanianPhoneField, CliqPanel, CardDemoModal
│   │   └── home/                   # ShowroomHero, FeaturedCollections, CraftsmanshipSection, LifestyleLookbook
│   ├── data/
│   │   ├── catalog.ts
│   │   ├── governorates.ts
│   │   ├── lifestyle.ts
│   │   └── reviews.ts
│   ├── i18n/
│   │   ├── routing.ts
│   │   └── request.ts
│   ├── lib/
│   │   ├── format.ts               # JOD 3-decimal Intl.NumberFormat & date helpers
│   │   ├── validation.ts           # +962 mobile validation & checkout schemas
│   │   └── seo.ts                  # hreflang metadata & JSON-LD builders
│   └── store/
│       └── useShowroomStore.ts     # persisted Zustand store
└── tests/
    ├── mobile.spec.ts              # adapted from tests.mobile.example.ts across all routes
    └── smoke-flow.spec.ts          # browse, filter, variant, cart, COD checkout, language switch, 3D poster fallback
```

---

## 11. Localization Plan (Arabic Default & Full RTL)

- **Routes:** `ar` (default, `dir="rtl"`) and `en` (`dir="ltr"`). Language switcher keeps the user on the exact current path (including product slug or catalog query params).
- **Messages:** Every UI string, label, aria-label, hotspot label, validation error, governorate name, and review exists with identical keys in `messages/ar.json` and `messages/en.json`. Arabic copy written in refined Modern Standard Arabic suited to luxury interior retail (flagged as *"needs native review"* in `README.md`).
- **Logical Layout & Mirroring:** Zero physical `ml-*`, `mr-*`, `left-*`, or `right-*` layout utilities. Cart drawer opens from inline-end, stepper/progress bars fill right-to-left in Arabic, back/next directional icons mirror in RTL while logos, photos, and 3D viewport axes stay un-mirrored.
- **JOD & Numbers:** All currency values use `Intl.NumberFormat(locale, { style: 'currency', currency: 'JOD', minimumFractionDigits: 3, maximumFractionDigits: 3, numberingSystem: 'latn' })`. Phone inputs, SKUs, and CliQ codes wrap in `<bdi dir="ltr">`.
- **SEO & Alternates:** Every `[locale]` route emits `<link rel="alternate" hreflang="ar" ...>`, `hreflang="en"`, and `hreflang="x-default"` pointing to `/ar/...`.

---

## 12. Milestones

### [x] Milestone 1 — Scaffold, Config, Design System & Localization Core
- **Scope:** Initialize Next.js (App Router, TypeScript strict, Tailwind v4, `output: 'export'`, `images: { unoptimized: true }`), ESLint + Prettier, shadcn/ui base, `next-intl` static `[locale]` shell (`ar` default, `en`), fonts (`Tenor Sans`, `Plus Jakarta Sans`, `IBM Plex Sans Arabic`), gallery color tokens, `DemoBanner`, `Header`, `Footer` (credits + Hayderov attribution), `LanguageSwitcher`, `sitemap.xml` / `robots.txt` setup, `.env.example`, and `.gitignore` (protecting `.env`, `cloudflare.txt`, `pixabay api key.txt`).
- **Acceptance Criteria:** `/ar/` and `/en/` render statically in `out/` with correct `lang`/`dir`, `hreflang`, zero horizontal overflow at 320px, and clean `Demo mode` notice.
- **Verification Commands:** `pnpm lint && pnpm typecheck && pnpm build`
- **Commit:** `chore: scaffold bilingual nextjs showroom shell and design tokens`

### [x] Milestone 2 — Asset Pipeline (Poly Haven, GLB Optimization, Studio Renders & Pixabay)
- **Scope:** Implement and run `scripts/fetch-polyhaven.mjs`, (if approved) `scripts/build-lighting-models.mjs`, `scripts/optimize-models.mjs` (enforcing ≤ 1.5 MB ceiling & ≤ 800 KB target per GLB), `scripts/render-studio-assets.mjs` (single shared `studio_small_09` HDRI + camera rig producing uniform product & variant WebP images), and `scripts/fetch-pixabay.mjs` (~20 local WebP lifestyle photos). Generate `ASSETS.md` listing every asset's source, ID/slug, author, and license.
- **Acceptance Criteria:** All 16 GLBs pass byte-budget check; all variant thumbnails and posters exist under `public/images/products/`; ~20 local WebP photos exist under `public/images/lifestyle/`; `ASSETS.md` is complete; zero runtime API calls or hotlinks.
- **Verification Commands:** `node scripts/verify-assets.mjs && pnpm lint && pnpm typecheck && pnpm build`
- **Commit:** `feat(assets): add poly haven 3d models, studio renders, pixabay photography, and ASSETS.md`

### [x] Milestone 3 — Data Layer, Persisted Store & Home Showcase
- **Scope:** Create typed data modules (`catalog.ts`, `governorates.ts`, `reviews.ts`, `lifestyle.ts`), Zustand persisted store (`cart`, `wishlist`, `compare`, `recentlyViewed`, `lastOrder`), `Intl` JOD 3-decimal formatter, and complete the **Home** page (`ShowroomHero` with scroll-driven framing + interactive finish spotlight using high-res posters only, `FeaturedCollections`, `CraftsmanshipSection`, `LifestyleLookbook`, mock `NewsletterForm`), plus global `CartDrawer` with free-shipping bar and promo code support.
- **Acceptance Criteria:** Home loads with zero 3D/GLB network payload, interactive Cart Drawer works in RTL and LTR and persists across reload.
- **Verification Commands:** `pnpm lint && pnpm typecheck && pnpm build`
- **Commit:** `feat(home): implement catalog data, persisted store, cart drawer, and showroom home`

### [ ] Milestone 4 — Catalog, Quick View, Compare, Wishlist & Secondary Pages
- **Scope:** Build `/[locale]/catalog/` (instant search, bottom-sheet mobile filters + desktop sidebar filters, sort, interactive card color swatches swapping thumbnail images, Quick View modal, Wishlist toggle, max-3 Compare selection bar), plus `/[locale]/wishlist/`, `/[locale]/compare/`, `/[locale]/about/`, `/[locale]/delivery-returns/`, and `/[locale]/contact/` (with WhatsApp primary CTA and demo contact info).
- **Acceptance Criteria:** Filtering, sorting, search, card swatches, wishlist, and 3-item compare work seamlessly at 320px–1440px in both `ar` and `en`.
- **Verification Commands:** `pnpm lint && pnpm typecheck && pnpm build`
- **Commit:** `feat(catalog): build catalog filters, swatch image switching, compare, wishlist, and info pages`

### [ ] Milestone 5 — Product Detail Page, Lazy 3D/AR Viewer & Checkout Flow
- **Scope:** Build `/[locale]/products/[slug]/` with poster-first `<model-viewer>` lazy-loading (on tap or IntersectionObserver, with clean non-WebGL poster fallback), RTL-aware keyboard orbit/zoom/hotspot controls, AR trigger (`scene-viewer`/`webxr`/`quick-look`), variant switcher, 12-governorate shipping calculator, seeded reviews, recently viewed, related items, and sticky safe-area mobile Add-to-Cart bar. Build `/[locale]/checkout/` (4-step flow, `+962` validation, governorate shipping, COD, CliQ generated reference, and "Pay by Card (Demo)" modal with zero card inputs) and `/[locale]/order-confirmation/` (printable receipt).
- **Acceptance Criteria:** 3D viewer never loads on initial page render; WebGL fallback displays cleanly; checkout validates `+962` numbers and generates receipt without collecting card data.
- **Verification Commands:** `pnpm lint && pnpm typecheck && pnpm build`
- **Commit:** `feat(product-checkout): add lazy 3d/ar viewer, jordan checkout flow, and printable receipt`

### [ ] Milestone 6 — Playwright E2E, Mobile Pass, Quality Audit & Documentation
- **Scope:** Configure `playwright.config.ts` (`Mobile Safari`, `Mobile Safari small`, `Mobile Chrome`, `Desktop Chrome`), write `tests/mobile.spec.ts` (all main routes) and `tests/smoke-flow.spec.ts` (browse, filter, open product, pick variant, add to cart, COD checkout, switch language, poster fallback & `<model-viewer>` presence check). Take and visually inspect full-page screenshots at 320, 360, 390, and 430px in `ar` and `en`. Run `web-quality-audit`, `accessibility`, and `seo` checks (targeting Lighthouse ≥ 90 on non-3D pages, ≥ 95 Accessibility). Write `README.md` (with screenshots and deploy URL placeholder) and prepare the real-device phone verification checklist.
- **Acceptance Criteria:** All Playwright suites pass across all 4 browser projects; zero high-severity audit issues; static `out/` serves cleanly locally.
- **Verification Commands:** `pnpm lint && pnpm typecheck && pnpm build && pnpm exec playwright test`
- **Commit:** `test(qa): complete mobile pass, e2e smoke tests, quality audit, and README`

---

## 13. Risks and Out-of-Scope Items

- **Risks & Mitigations:**
  1. **Lighting Range Coherence in Poly Haven:** Mitigated via the proposed 3 bespoke Poly Haven-textured lighting GLBs (pending user confirmation in review).
  2. **iOS Quick Look USDZ Compatibility:** `@google/model-viewer` handles on-the-fly USDZ generation client-side for iOS Safari when `ios-src` is omitted, or uses static USDZ if supplied; must be tested on a physical iPhone during real-device QA because desktop WebKit emulation does not launch AR Quick Look.
  3. **Headless WebGL Unavailability:** Playwright tests verify poster-first loading, interactive UI state, `<model-viewer>` DOM mounting on tap/scroll, and graceful non-WebGL fallback rather than GPU pixel rendering.
  4. **Mobile Viewport Address Bar Jumpiness:** Avoided by using `min-h-svh`, `env(safe-area-inset-*)`, and GPU-only (`transform`/`opacity`) scroll motion.
- **Out of Scope:** Real payment gateway integration, card input fields, backend inventory/user accounts, real email/SMS dispatch, or live runtime calls to Poly Haven/Pixabay APIs.
