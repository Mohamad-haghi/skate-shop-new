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
