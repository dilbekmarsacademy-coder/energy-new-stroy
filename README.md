# ENERGY NEW STROY — veb-sayt (frontend)

ООО «ENERGIYA NEW STROY» uchun B2B sayt: metall konstruksiyalar, metall ko'priklar, LEP tayanchlari (35–750 kV),
yoritish tayanchlari va machtalar. Uslub: qorong'u "muhandislik blueprint + sanoat metali + elektr".
Barcha 3D modellar **protsedural** (kod bilan generatsiya qilinadi) — tashqi 3D fayl yoki CDN kerak emas.

> Hozircha faqat frontend. Backend ulanadigan joylar pastda — "Backend ulash" bo'limida.

## Ishga tushirish

Talab: Node.js 22+ (sinovda 24 ishlatilgan).

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # sitemap + tsc + vite build → dist/
npm run preview    # dist/ ni lokal ko'rish
npm run lint       # ESLint (0 xato, 0 ogohlantirish)
npm run analyze    # bundle hisobot: dist/stats.html
npm run sitemap    # faqat public/sitemap.xml va robots.txt ni qayta yaratish
```

`.env.example` → `.env` (yoki Vercel env):

| O'zgaruvchi     | Ma'nosi                                                  |
| --------------- | -------------------------------------------------------- |
| `VITE_SITE_URL` | Saytning asosiy domeni (canonical, hreflang, sitemap, OG) |

## Deploy (Vercel)

`vercel.json` tayyor: Vite framework, SPA rewrite (`/ru/...`, `/en/...`, `/katalog/...` → `index.html`),
`/assets/*` uchun `immutable` kesh. Vercel loyihasida `VITE_SITE_URL` ni o'rnating.

## Tuzilma

```
src/
  app/            App, marshrutlar (lazy), sahifa o'tish "sweep" animatsiyasi, ErrorBoundary
  components/
    ui/           UI kit: Button, SectionLabel, RevealText, SpotlightCard, Tabs, Modal, Toaster, CountUp, ...
    layout/       Header (mega-menyu), MobileMenu, Footer, Seo, Cursor, Preloader, RequestDrawer, CompareModal, CommandPalette
    sections/     Bosh sahifa bo'limlari (Hero, Stats, Categories, VoltageExplorer, Configurator, Process, ...)
    catalog/      ProductCard, DualRange
    forms/        LeadForm (react-hook-form + zod)
    three/        ModelViewer, ProductViewer, Hotspots, MeasureOverlay, ExplodeControl, MaterialSwitcher,
                  DrawingExport, BlueprintSketch, lazy.tsx (3D modullarning lazy o'ramlari)
  lib/three/      materials.ts, builder.ts (ModelSpec → InstancedMesh), drawing.ts (SVG chizma),
                  insulators.ts, generators/ (latticeTower, structural, bridge, lighting, shared)
  data/           types.ts, products.ts, categories.ts, projects.ts
  locales/        uz.json (asosiy), ru.json, en.json — barcha matnlar shu yerda
  store/          zustand: so'rov ro'yxati, taqqoslash, UI, toast, canvas budjeti
  hooks/, styles/ (tokens.css, index.css)
scripts/generate-sitemap.ts
```

**Tillar:** `/` — o'zbek, `/ru/...` — rus, `/en/...` — ingliz. Tanlangan til `localStorage`da (`ens-lang`) saqlanadi.
ru/en tarjimalari alohida chunk bo'lib, faqat kerak bo'lganda yuklanadi.

## Mahsulot qo'shish

1. `src/data/products.ts` → `products` massiviga yangi obyekt qo'shing (namuna — `П35-1`):

   ```ts
   {
     id: 'p110-3', slug: 'p110-3', category: 'lep-tayanchlari', marking: 'П110-3',
     voltageClass: 110, circuits: 1, type: 'oraliq',
     icingRegion: 'I–III', windRegion: 'I–III', conductors: ['AC-120/19'],
     baseSizeL: 2.2, heightH: 27.5, heightToLowerTraverseH: 19.5, hVariants: [],
     massWithZincKg: 3400, typicalProject: '3.407-68', traverseLengths: [2.5, 3.5],
     note: { uz: '…', ru: '…', en: '…' },
     generatorParams: { kind: 'latticeTower', voltage: 110, circuits: 1, variant: 'oraliq',
                        H: 27.5, h: 19.5, L: 2.2, traverseLengths: [2.5, 3.5] },
     verified: true, // katalogdan tekshirilgan bo'lsa true; namuna bo'lsa false (+ "// DEMO" izohi)
   },
   ```

   LEP tayanchlari uchun qisqaroq yo'l — `demoTower({...})` yordamchisi.
2. `slug` lotin harflarida bo'lsin — URL: `/katalog/<category>/<slug>`.
3. `npm run sitemap` (yoki `npm run build`) — yangi sahifa sitemap'ga qo'shiladi.
4. 3D model `generatorParams` dan avtomatik quriladi; katalog, qidiruv (⌘K), konfigurator, taqqoslash avtomatik ishlaydi.

`verified: false` mahsulotlarda sahifada **"Namuna ma'lumot"** belgisi ko'rinadi.

## Yangi 3D generator qo'shish

1. `src/data/types.ts` → `GeneratorParams` union'iga yangi `kind` qo'shing (masalan `{ kind: 'billboard'; W: number; H: number }`).
2. `src/lib/three/generators/<fayl>.ts` da funksiya yozing: `(p) => ModelSpec`.
   `PartBuilder` dan foydalaning: `member/angle/bar/tube/block/sphere` — har bir element instanced qilinadi;
   har qism (`PartSpec`) uchun `key` (hotspot matni uchun), `explode` vektori va material turi beriladi;
   `finalizeSpec()` o'lchamlar (`H/h/L` dimension'lar) va chegaralarni hisoblaydi.
3. `generators/index.ts` → `generateSpec` `switch`iga yangi `case` qo'shing.
4. Yangi qism kalitlari bo'lsa — `builder.ts` dagi `PartKey` va `locales/*.json` → `parts.<key>` matnlari.
5. `/dev/3d` sahifasidagi `GALLERY` ro'yxatiga mahsulot qo'shib, ajratish/o'lcham/material va draw call statistikasini tekshiring.

Bir xil `ModelSpec` 3D sahna, SVG blueprint eskiz (`BlueprintSketch`) va yuklab olinadigan texnik chizma (`drawing.ts`) uchun ishlatiladi.

## Almashtirilishi kerak bo'lgan ma'lumotlar (TODO_REPLACE / DEMO)

| Nima                                         | Qayerda                                                                 |
| -------------------------------------------- | ----------------------------------------------------------------------- |
| KPI raqamlar (tajriba, tonna/yil, loyihalar, modellar) | `src/data/products.ts` → `companyStats`                          |
| Manzil, telefon, e-mail, ish vaqti           | `src/locales/*.json` → `footer.*`, `contact.*`; `Seo.tsx` → `organizationLd()` |
| Ijtimoiy tarmoq havolalari                   | `src/components/layout/Footer.tsx`                                      |
| 42 ta DEMO mahsulot qiymatlari (`verified:false`) | `src/data/products.ts` (`// DEMO` belgilari)                        |
| Loyihalar (rasm, nom, joy, yil)              | `src/data/projects.ts` (`image`), `locales` → `projectsPage.*`          |
| Sertifikatlar, hamkorlar logotiplari, ISO raqami | `Trust.tsx`, `Company.tsx`                                          |
| Jamoa a'zolari                               | `Company.tsx`, `locales` → `company.team*`                              |
| Xarita koordinatalari                        | `src/pages/Contact.tsx` (statik stilizatsiyalangan xarita)              |
| PDF katalog                                  | `public/catalog-ens.pdf` (hozir vaqtinchalik namuna)                    |
| OG rasm                                      | `public/og-image.png` (1200×630)                                        |
| Domen                                        | `VITE_SITE_URL`                                                         |

Haqiqiy (tekshirilgan) mahsulotlar: **П35-1**, **П35-1Т**.

## Backend ulash

1. **So'rov formasi** — `src/components/forms/LeadForm.tsx`, `onSubmit` ichidagi `// TODO: API ulash`.
   Hozir ma'lumot konsolga va `localStorage` (`ens-leads`) ga yoziladi. O'rniga:
   `POST /api/leads` (`multipart/form-data`: name, company, phone, product, message, items[] (slug, qty), file).
   Muvaffaqiyat/xato holatlari va toast'lar tayyor.
2. **Mahsulotlar** — `src/data/products.ts` → `products` massivi. API'ga o'tishda
   `GET /api/products` (va `GET /api/products/:slug`) `Product` tipini (`src/data/types.ts`) qaytarsin;
   `productBySlug`, `productsByCategory`, `similarProducts` funksiyalarini fetch/kesh (masalan TanStack Query) bilan almashtiring.
   `generatorParams` backend'da saqlanadi — 3D model frontendda generatsiya qilinadi.
3. **Loyihalar / statistika** — `src/data/projects.ts`, `companyStats` → `GET /api/projects`, `GET /api/stats`.
4. **Katalog PDF** — statik fayl yoki CDN havolasi (`Footer.tsx`).

## Ishlash va qulaylik

- three.js / r3f / 3D komponentlar `lazy.tsx` orqali alohida yuklanadi — sahifa matni 3D'ni kutmaydi.
- Bir vaqtda faqat 2 ta faol canvas (`useCanvasBudget`), qolganlari `frameloop="demand"`; ko'rinmaydigan canvas'lar o'chiriladi.
- Mobil/zaif qurilmalarda LOD pasaytiriladi, bloom o'chadi; `prefers-reduced-motion`da avto-aylanish va scroll animatsiyalari yo'q.
- Har bir 3D ko'rinishning matnli muqobili (parametrlar jadvali) bor; klaviatura: `E` ajratish, `M` o'lchamlar, `H` qismlar, `R` tiklash, `D` chizma.
- Muhit yoritilishi protsedural (Lightformer) — HDRI CDN'ga bog'liq emas, sayt offline ham ishlaydi.

Lighthouse (lokal `vite preview`, 2026-12-04): desktop — Perf 96–99, A11y 97–100, Best Practices 100, SEO 100;
mobil (simulyatsiya: sekin 4G + 4× CPU) — Perf 83–91, A11y 100, SEO 100.
