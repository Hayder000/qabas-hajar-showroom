# قَبَس وحجر | Qabas & Hajar

Bilingual (Arabic RTL default, English LTR) static storefront and 3D/AR architectural showcase for a fictional contemporary furniture and lighting showroom in Abdoun, Amman, Jordan.

**Live Demo:** Static Cloudflare Pages bundle ready (`pnpm build` outputs `out/`). Deployment URL will be linked here once published to Cloudflare Pages.

> **Demo Notice:** All prices are shown in Jordanian Dinars (`JOD` with 3 decimal places). Cart, wishlist, compare tray, newsletter, CliQ payment references, and Cash on Delivery checkout persist locally in browser storage (`localStorage`). No real payments or card inputs exist anywhere in the application. The showroom phone (`+962 79 000 0000`) is a non-working placeholder number.

---

## Screenshots

| Arabic Showroom Hero (Desktop RTL)                           | English Showroom Hero (Desktop LTR)                           |
| ------------------------------------------------------------ | ------------------------------------------------------------- |
| ![Arabic Home Desktop](docs/screenshots/home-ar-desktop.png) | ![English Home Desktop](docs/screenshots/home-en-desktop.png) |

| Mobile Catalog (390px Arabic RTL)                                | Product Detail & 3D Stage (390px Mobile)                            |
| ---------------------------------------------------------------- | ------------------------------------------------------------------- |
| ![Mobile Catalog Arabic](docs/screenshots/catalog-ar-mobile.png) | ![Mobile Product 3D Arabic](docs/screenshots/product-ar-mobile.png) |

---

## Features

- **Bilingual Arabic-First RTL & English LTR:** Full `next-intl` static localization (`/ar` default, `/en` secondary) with `IBM Plex Sans Arabic`, `Tenor Sans`, and `Plus Jakarta Sans`, logical Tailwind spacing (`ms-*`/`ps-*`/`start-*`), directional mirroring, and `hreflang` SEO alternates.
- **Poster-First Lazy 3D & AR Product Stage:** Renders consistent studio WebP posters on initial load (`0` GLB requests before user interaction) and lazy-loads `@google/model-viewer` + Draco-compressed `.glb` assets only on tap or scroll. Supports iOS Quick Look (`quick-look`) and Android WebXR / Scene Viewer (`webxr scene-viewer`), RTL-aware keyboard orbit/tilt/zoom buttons, dimension hotspots (`cm`/`mm`), live PBR finish switching, and a graceful poster gallery fallback when WebGL is disabled.
- **Unified Studio Product Pipeline:** Automated build pipeline fetches CC0 models and lighting (`studio_small_09` HDRI) from Poly Haven, constructs 3 cohesive architectural lighting GLBs, compresses all 16 models with `gltf-transform` (Draco + WebP textures under strict size budgets), and renders 48 consistent multi-variant studio thumbnails and posters from a single camera rig.
- **Catalog Discovery & Quick Comparison:** Instant bilingual search, category/price/material/color/stock filtering (inline rail on desktop, safe-area bottom sheet on mobile), sort modes, live swatch-to-thumbnail swapping on product cards, Quick View dialog, persistent Wishlist, and side-by-side 3-piece Compare view.
- **Jordan-Focused Cart & Demo Checkout:** Mirrored slide-over Cart Drawer with a `250.000 JOD` free-shipping progress bar and demo promo codes (`QABAS10`, `AMMAN15`). Multi-step Checkout covers contact validation (`+962 7X` / `07X`), all 12 Jordanian governorates, standard vs. white-glove delivery calculation, Cash on Delivery, CliQ alias transfer (`QABAS.SHOWROOM.DEMO`) with generated reference code, a non-transactional Card Test Mode dialog (zero card inputs), and a printable `@media print` receipt.
- **Amman Editorial & Client Care Pages:** Dedicated Craftsmanship story (`/about`), Governorate Rates & 14-day Return policy (`/delivery-returns`), and Contact page (`/contact`) with primary WhatsApp ordering CTA.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, `output: 'export'`), React 19, TypeScript (strict)
- **Styling & UI:** Tailwind CSS v4, Radix UI Dialog / Tabs, Lucide Icons, Motion (`prefers-reduced-motion` aware)
- **Localization & State:** `next-intl` 4, Zustand 5 (`localStorage` persistence)
- **3D & Asset Pipeline:** `@google/model-viewer`, `@gltf-transform/cli`, Three.js, Sharp
- **Testing & QA:** Playwright (Mobile Safari, small 320px Mobile Safari, Mobile Chrome, Desktop Chrome) & Lighthouse

---

## Local Development

```bash
# 1. Install dependencies
pnpm install

# 2. Optional: configure Pixabay key if re-downloading interior photos
cp .env.example .env

# 3. Start development server
pnpm dev

# 4. Run full verification pipeline
pnpm format && pnpm lint && pnpm typecheck && pnpm build && pnpm test:e2e

# 5. Serve the static export locally
pnpm start
```

> **Note on Asset Scripts:** Pre-rendered posters, compressed `.glb` models, Draco decoders, and curated `.webp` interior photographs are already committed under `public/`. Re-running the download/render scripts in `scripts/` (`fetch-polyhaven.mjs`, `fetch-pixabay.mjs`, `optimize-models.mjs`, `render-studio-assets.mjs`, `generate-assets-doc.mjs`) is only needed if regenerating assets.

---

## Real-Device Verification Notes

Automated browser emulation passes across Mobile Safari (390px and 320px), Mobile Chrome (Pixel 7), and Desktop Chrome, while hardware-specific behaviors require testing on physical devices before commercial production:

- **iPhone (Safari):** Test iOS Quick Look AR launch (`View in your room`), on-the-fly USDZ conversion with `@google/model-viewer`, safe-area inset spacing on iPhone home indicator, `16px+` input zoom prevention, and WebGL touch orbit responsiveness.
- **Android (Chrome):** Test Scene Viewer / WebXR AR placement, pinch-to-zoom without page scroll capture, and mid-tier GPU frame pacing when rotating higher-detail walnut/leather models.
- **Arabic Editorial Review:** Arabic interface and catalog copy is complete and structured for RTL Jordan dialect conventions (`د.أ`, `+962`, Amman/governorate naming), and **needs native editorial review** prior to a live commercial launch.

---

## Credits & Licensing

- **Powered by [Poly Haven](https://polyhaven.com):** All base 3D models, PBR material textures, and studio HDRI lighting (`studio_small_09`) are sourced under the CC0 public domain license via the public Poly Haven API.
- **Interior Photography via [Pixabay](https://pixabay.com):** Room and material atmosphere images are stored locally under `public/images/lifestyle/` under the Pixabay Content License.
- **Complete Asset Registry:** See [ASSETS.md](ASSETS.md) for every model slug, Pixabay photo ID, creator attribution, dimension readout, and file size.

---

**Made by: Hayderov** | **المصمم و المطور: حيدروف** — _Qabas & Hajar (Amman Architectural Showroom Demo)_
