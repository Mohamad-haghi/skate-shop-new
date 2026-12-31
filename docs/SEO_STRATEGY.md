# Skate Shop SEO Strategy & Implementation Roadmap

Last reviewed: 2026-12-31
Status: planning and technical foundation; public indexing is intentionally disabled.

## 1. SEO objective

Build sustainable organic visibility for a Persian-language skateboard shop and its product catalogue. Priorities:

1. Help people discover relevant products and useful skateboard information.
2. Make every important page understandable, crawlable, fast, and useful on mobile.
3. Build trust through accurate business information, real product details, original photography, and transparent policies.
4. Measure search visibility and qualified visits, then improve based on evidence.

SEO cannot promise first place or fixed rankings. Do not use keyword stuffing, doorway pages, copied descriptions, fake reviews, fabricated business details, or paid-link schemes.

## 2. Current-state audit (2026-12-31)

### Confirmed

- Website is a single-page React/Vite showcase with Persian language and RTL direction.
- The public page currently uses sample product names, sample descriptions, and sample images.
- Product filters and product detail modal do not currently provide dedicated, crawlable URLs for each product.
- index.html has a Persian title and description that explicitly identify the page as a sample showcase.
- index.html includes meta name="robots" content="noindex, nofollow".
- No public/robots.txt or public/sitemap.xml exists on showcase-v1.
- Current GitHub Pages URL uses a repository subpath: /skate-shop-new/. The eventual production domain and canonical host are not selected.
- Contact and business details remain placeholders or unconfirmed.

### Consequence

Do not remove noindex or submit the current sample website for indexing. Do not create a sitemap containing sample or placeholder URLs. Keep staging and public launch separate.

## 3. Decisions required before final keyword targeting

The following inputs must be confirmed before writing location-specific landing pages or final metadata:

- Main market: Iran nationwide, one or more named cities, or another country.
- Primary language(s): Persian only, or Persian plus English.
- Confirmed business name, address/service area, phone, social profiles, and customer-support channel.
- Actual fulfilment model: physical shop, online-only, pickup, shipping regions, or a combination.
- Real product brands, product types, variants, and categories that the business actually carries.
- Final domain and preferred canonical host (www or non-www).

Do not infer local business details from the developer's or site owner's device location.

## 4. Keyword research framework

Build a keyword map from real customer language, Search Console data, keyword tools, competitor SERPs, customer questions, and actual catalogue inventory. These are research themes, not claims of search volume or ranking difficulty.

### Product and category intent

- خرید اسکیت برد
- خرید اسکیت بورد
- اسکیت برد کامل
- دک اسکیت
- کفش اسکیت برد
- چرخ اسکیت
- بلبرینگ اسکیت
- تراک اسکیت
- لوازم و تجهیزات اسکیت برد
- تجهیزات ایمنی اسکیت

Only create a category landing page when the corresponding real products and helpful category-specific copy exist.

### Informational intent

- راهنمای خرید اسکیت برد
- انتخاب سایز دک اسکیت
- تفاوت اسکیت کامل و قطعات جداگانه
- راهنمای انتخاب چرخ اسکیت
- نگهداری و مراقبت از اسکیت برد
- تجهیزات ایمنی موردنیاز اسکیت
- راهنمای مبتدیان اسکیت برد

Publish only articles that can be researched, checked, and made genuinely useful. Avoid thin AI-generated pages and near-duplicate keyword variants.

### Brand and product intent

After confirming actual brands and product SKUs, research brand + product combinations and model-specific searches. Do not publish brand pages for brands not stocked or represented.

### Local intent

If a verified physical shop or service area exists, research city + product/shop phrases and build a truthful local landing page. Do not create fake city pages or a Google Business Profile for a business that is not eligible.

## 5. Information architecture target

A possible future structure, subject to actual inventory and business model:

- Home
- Skateboard decks
- Complete skateboards
- Skate shoes
- Wheels
- Trucks and bearings (only if stocked)
- Protective equipment
- Accessories
- Product detail pages
- Buying guides / learning centre
- About the business
- Contact and verified location
- Shipping, returns, warranty, privacy, and terms (only policies actually adopted)

Each indexable page must have a distinct purpose, descriptive URL, unique title, useful main heading, original copy, internal links, and an appropriate canonical URL.

## 6. Technical SEO requirements

### Crawl and index controls

- Keep noindex, nofollow during sample/staging phase.
- At launch, remove noindex only after real content, canonical domain, redirects, and technical QA are approved.
- Provide a correct robots.txt that does not block required CSS, JS, images, or indexable pages.
- Generate an XML sitemap containing only canonical, indexable, successful URLs.
- Set a single canonical host and HTTPS.
- Redirect alternate host/protocol variants to the canonical host.
- Avoid indexing search/filter query combinations, modal states, empty category pages, and duplicate URLs.
- Use crawlable anchor links for navigation and important product/category links.

### React and rendering

- Current website is a single-page React app; product modal/filter state is not a substitute for individual crawlable product URLs.
- Before large product-catalogue SEO launch, provide stable product and category URLs.
- Evaluate static pre-rendering or server-side rendering for key pages so meaningful page content and metadata are present in initial HTML.
- Ensure titles, descriptions, canonical URLs, headings, and structured data are correct per page, not only changed after client-side interaction.
- Preserve a useful not-found response/page for invalid product URLs.

### Metadata and sharing

For each indexable page:
- Unique, concise, accurate title.
- Unique meta description that accurately summarizes the page.
- One clear primary H1 and logically nested section headings.
- Descriptive image alt text based on what the image actually shows.
- Open Graph title, description, and image for sharing.
- Canonical URL.

Do not stuff every keyword into every title. Avoid misleading claims such as “best”, “cheapest”, “official”, or location claims without evidence.

### Structured data

Add only schema types that match visible, verified page content:
- Organization or Store/LocalBusiness only after business identity and details are verified.
- Product only on real product detail pages, with accurate visible product properties.
- BreadcrumbList only when visible navigation breadcrumbs exist.
- Article only for genuine editorial articles with author/date information.

Never add fake ratings, reviews, prices, availability, or business addresses. Validate structured data before launch. Structured data can make a page eligible for rich results; it does not guarantee them.

### Performance and accessibility

- Mobile-first testing on real mobile browsers.
- Optimize and size product images; use modern formats where supported.
- Set image dimensions and lazy-load below-the-fold images without delaying the primary hero image.
- Reduce unnecessary JavaScript and animation work.
- Check Core Web Vitals: LCP, INP, and CLS.
- Preserve keyboard access, semantic landmarks, contrast, labels, and reduced-motion support.

## 7. Content quality and trust

- Replace all sample copy and images with verified product information and original images.
- Write useful descriptions: what the product is, relevant dimensions/materials/specifications, compatibility, intended use, and care guidance when known.
- Clearly distinguish verified specifications from unknown information.
- Add real business identity, contact, fulfilment, return, warranty, and privacy information only after owner confirmation.
- Build buying guides from genuine expertise and customer questions.
- Review and update content when products, stock, policies, or specifications change.
- Do not invent expert authors, certifications, customer testimonials, or years in business.

## 8. Measurement and improvement

Before indexing:
- Select canonical domain and HTTPS.
- Create Google Search Console property and verify ownership.
- Create Bing Webmaster Tools property if useful for target market.
- Connect privacy-appropriate analytics only after deciding on consent/privacy requirements.
- Record a baseline for performance and technical SEO.

After launch:
- Submit the XML sitemap in Search Console.
- Inspect representative home, category, product, and article URLs.
- Monitor indexing, canonical selection, crawl errors, mobile usability signals, and Core Web Vitals.
- Review impressions, clicks, CTR, average position, and search queries by page.
- Track useful outcomes (contact clicks, qualified enquiries, or purchases only if commerce is genuinely activated).
- Review monthly; prioritize fixes by impact and effort.

## 9. Delivery phases and acceptance criteria

### Phase 0 — Safe foundation (now)
- Record this SEO strategy and baseline.
- Keep sample content out of the index.
- Keep current public behavior unchanged.
- Confirm market/language/domain decisions before local targeting.

### Phase 1 — Technical architecture
- Decide rendering strategy for indexable pages.
- Define route map, canonical URL policy, metadata model, robots/sitemap generation.
- Add automated checks for titles, descriptions, canonical tags, heading structure, broken internal links, and sitemap eligibility.
- Verify mobile performance and accessibility.

### Phase 2 — Real content and keyword map
- Complete verified product/category inventory.
- Research target-market keywords and map one primary intent to each page.
- Write unique category/product copy and genuinely useful guides.
- Approve business identity and policies.

### Phase 3 — Pre-launch SEO QA
- Test redirects, HTTPS, canonical URLs, robots, sitemap, metadata, structured data, 404 handling, image alt text, and crawlable links.
- Confirm no sample or placeholder content remains.
- Confirm all pages intended for search can be indexed and no private/admin pages can be indexed.
- Obtain owner approval before removing noindex.

### Phase 4 — Launch and growth
- Remove noindex only after approval.
- Verify Search Console and submit sitemap.
- Monitor crawl/indexing and fix errors.
- Improve content and internal linking based on real search data.
- Build legitimate brand mentions and relevant links through useful partnerships/content, not link schemes.

## 10. Current release gate

SEO implementation must not change the current public indexation state. The website remains a sample showcase with noindex enabled. This document is a roadmap, not evidence that the site currently ranks or is ready for indexing.


## 11. Confirmed target market and first-pass keyword/competitor research (2026-12-31)

### Confirmed targeting decisions

- Geographic market: all of Iran.
- Primary language: Persian only.
- Do not create city-specific landing pages as part of the current national strategy.
- Keep Persian spelling variants (اسکیت برد، اسکیت‌برد، اسکیت بورد) naturally represented in copy; do not create duplicate pages for spelling variants.
- Distinguish skateboard intent from generic roller-skating intent. The standalone term «اسکیت» is broad and can attract users looking for inline/quad skates rather than skateboards.

### First-pass keyword clusters

Priority is qualitative and based on commercial intent, relevance to the planned catalogue, and competitor page structures. No search-volume, CPC, or keyword-difficulty figures have been verified; do not present these priorities as measured demand.

| Priority | Cluster | Example Persian queries | Intended page |
|---|---|---|---|
| Very high | Core purchase intent | خرید اسکیت برد، خرید اسکیت‌برد، قیمت اسکیت برد، فروشگاه اسکیت برد | Main skateboard category / homepage |
| Very high | Complete boards | اسکیت برد کامل، خرید اسکیت برد کامل، اسکیت برد آماده | Complete boards category |
| High | Decks | تخته اسکیت برد، دک اسکیت، قیمت تخته اسکیت | Deck category |
| High | Components | تراک اسکیت برد، چرخ اسکیت برد، بلبرینگ اسکیت برد | Separate component categories where inventory supports them |
| High | Accessories | گریپ تیپ، پیچ و مهره اسکیت برد، آچار اسکیت برد، وکس اسکیت | Accessories category |
| Medium-high | Skill/style | اسکیت برد مبتدی، اسکیت برد حرفه‌ای، اسکیت خیابانی | Relevant category or buying guide, only where product range supports it |
| Medium | Footwear/apparel | کفش اسکیت برد، کفش اسکیت خیابانی | Only if actually stocked |
| Medium | Informational | راهنمای خرید اسکیت برد، انتخاب سایز دک، تفاوت اسکیت کامل و قطعات، نگهداری اسکیت برد | Learning centre / buying guides |

### Search intent and page mapping rules

- Assign one primary search intent to each indexable page. Supporting synonyms and spelling variants can appear naturally on that page.
- Do not target «اسکیت کفشی»، «اسکیت سرعت»، «اسکیت نمایشی» or other unrelated disciplines unless the business later confirms those product lines.
- Do not create brand/model pages until actual brands, SKUs, and product availability are verified.
- Do not create category pages for components that are not actually available.
- Product pages should contain verified specifications, dimensions, materials, compatibility, use case, and original imagery where available. Mark unknown specifications as unknown rather than guessing.
- Nationwide targeting does not justify fabricated shipping claims or local city pages. Shipping coverage and terms must be confirmed before they appear in SEO copy.

### Competitor observations (public pages reviewed 2026-12-31)

1. **Desire — https://desireshop.net/**: strongest direct specialist observed in this first-pass review. Its homepage explicitly targets skateboard purchase and educational queries; its navigation separates complete boards, decks, grip tape, trucks, wheels, bearings, hardware, tools, wax, accessories, and skateboard shoes. It also combines shop, academy, and magazine content.
2. **SFLY — https://iransfly.com/**: broader skate specialist with a skateboard category and individual skateboard product pages, alongside inline/other skate disciplines. Product pages expose some specifications such as deck material, wheel diameter, and bearing rating; educational content also discusses skateboard components.
3. **Skate Bazar — https://skatebazar.com/**: broader skate retailer; the reviewed homepage prominently features figure, speed, and children's skates. Treat as an indirect competitor for the current skateboard-only positioning.
4. **Skate Iran Ski — https://skateiranski.com/**: broad sports/skate retailer with skateboard and skateboard-accessory categories alongside inline skates, scooters, skiing, and other equipment. Treat as an indirect competitor.

These are qualitative observations of publicly visible pages, not a verified ranking of organic competitors or market share. Search results can vary by location, device, personalization, and time. Recheck live SERPs before final content publication.

### Initial competitive opportunity

- Keep the site's topical focus narrower and clearer than general skate shops: skateboards and their real components/accessories.
- Build useful buying guides that help users choose, rather than repeating generic sales phrases.
- Make product pages materially more useful through complete, accurate specifications, compatibility notes, intended skill level, care guidance, and original photos.
- Build crawlable category and product URLs. A filter or modal on a single-page showcase is not a substitute for dedicated landing pages.
- Do not claim competitor weaknesses as proven ranking gaps without page-by-page content and SERP analysis.

### Research limitations and next validation

- No reliable keyword-volume, CPC, or difficulty dataset has been collected yet. Use Google Search Console after launch and a suitable keyword dataset/tool before committing to volume-based forecasts.
- This first pass uses public competitor page structures and indexed page content; it does not establish their traffic, rankings, conversion rates, backlink profiles, or sales.
- Before final URL/content mapping, obtain the real product inventory and confirm which categories are genuinely offered.
- Keep noindex enabled and do not publish a sitemap or remove the noindex directive until the existing launch gates are satisfied and the owner approves.


## 12. SEO-ready technical foundation (implementation blueprint)

The site should be built so that SEO capabilities exist in the architecture before the public launch. This does not mean enabling indexing while sample data is present.

### Route model

Use stable, readable Persian-first content routes (ASCII slugs are acceptable if consistently applied). Proposed route contract:

| Page type | Example route pattern | Rule |
|---|---|---|
| Home | `/` | One canonical homepage |
| Main skateboard category | `/skateboards/` | Main commercial category |
| Child category | `/category/{slug}/` | Only for real, non-empty categories |
| Product | `/product/{product-slug}/` | Stable URL based on product slug; changing a title must not silently break the old URL |
| Guide | `/guides/{article-slug}/` | Editorial content with a unique purpose |
| About/contact/policies | `/about/`, `/contact/`, etc. | Only verified and adopted business information |

Final route patterns may be adjusted to the selected production platform, but they must remain stable, unique, crawlable, and independent of modal/filter state. Do not publish empty, duplicate, filtered, or sample routes.

### Shared content and SEO data model

Every future indexable page should expose a validated SEO object:
- `title`: required, unique, accurate page title.
- `metaDescription`: required, unique summary; no keyword stuffing.
- `canonicalPath`: required and normalized; absolute canonical URL is generated from the approved production origin at build/runtime.
- `robots`: explicit page-level policy; staging/sample pages default to noindex.
- `h1`: one primary visible heading.
- `socialTitle`, `socialDescription`, `socialImage`: optional sharing fields with safe defaults.
- `breadcrumbs`: derived from the real visible hierarchy.
- `structuredData`: generated only from verified visible fields and appropriate page type.

Product records should support optional editor-managed SEO title, meta description, and slug override. If an SEO override is blank, derive a sensible fallback from the product/category name; do not generate keyword-stuffed text. The public page must not expose hidden admin-only notes or internal fields.

### Rendering and metadata delivery

- Keep React as the presentation layer, but choose a production rendering strategy that delivers meaningful HTML and page-specific metadata on the first response for important category/product/guide routes.
- Evaluate static generation/pre-rendering first for the catalogue and guides; use server rendering only if catalogue freshness or operational requirements justify it.
- Each route must resolve to its own page content, title, description, canonical, Open Graph/Twitter metadata, and appropriate structured data before or during the initial HTML response in a crawler-readable way.
- Client-side navigation must preserve normal anchor semantics, browser history, direct-link loading, and refresh behavior.
- Unknown product/category/article slugs must return a genuine not-found result, not the homepage with a success status.
- Pagination and filter parameters must have a deliberate canonical/index policy; do not allow arbitrary filter combinations to create index bloat.

### Robots and sitemap lifecycle

- Keep the current showcase-wide noindex policy during development.
- Prepare a deterministic sitemap generator as part of the production build, but keep it disabled until the owner-approved launch gate.
- Sitemap input must be only published, canonical, non-empty, index-eligible routes. Exclude drafts, private products, admin routes, search/filter states, redirects, 404s, and sample records.
- A staging environment must remain noindex and must not be listed in the production sitemap.
- robots.txt must not be used as a substitute for noindex on pages that need removal from search; avoid blocking crawlers from seeing the noindex directive before deindexing is complete.
- At launch, verify robots, sitemap, canonical host, redirects, and Search Console URL inspection together.

### Product-admin to SEO workflow

- Product editor should provide optional SEO title, meta description, and URL slug fields, with character guidance and live preview.
- Slug changes should require an explicit confirmation and create/maintain a redirect from the previous public slug when a page has already been published.
- Draft/unpublished products must never enter public sitemap or public category listings.
- The product editor should show a simple SEO readiness checklist (title, description, image alt text, readable slug, useful product details) without promising a ranking score.
- Do not force the manager to understand technical SEO; provide Persian labels and plain-language validation.

### Automated acceptance tests

Before production launch, automate checks for:
- Unique non-empty title, description, canonical, and H1 for every eligible route.
- Exactly one canonical URL per route and no canonical to staging/sample URLs.
- Correct noindex/index policy by environment and content status.
- Sitemap contains only HTTP 200, canonical, published, eligible URLs.
- No draft/private/admin/search/filter URLs appear in sitemap.
- Product/category links are ordinary crawlable anchors.
- Direct loading and refresh work for every route.
- Invalid slugs produce a real 404.
- Structured data matches visible page content and contains no invented price, rating, stock, review, shipping, or business details.

### Current implementation boundary

This section defines the target foundation. It does not claim these route, metadata, sitemap, or rendering capabilities have already been implemented. The current public showcase remains unchanged and noindex. Implementation should be completed and tested on isolated branches before any production deployment.
