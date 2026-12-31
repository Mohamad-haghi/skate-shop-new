# Project Status and Decisions

Last updated: 2026-12-31

## Product decision

The current deliverable is a public product-introduction website, not an operational online store.

### Active in showcase mode

- Responsive Persian RTL layout
- Homepage / hero section
- Product catalogue with category filters and search
- Product detail modal
- Image gallery
- About and contact-information placeholders

### Explicitly inactive

- Product prices and discounts
- Shopping cart
- Checkout and order submission
- Customer accounts
- Payment gateway
- Inventory and stock synchronization
- Order tracking

## Future online-store direction

The project must remain capable of evolving into an online store without rebuilding the presentation layer. The old commerce code is isolated in src/legacy/LegacyStoreApp.tsx as a legacy reference, but it is not production-ready and is not exposed in the current experience. A future commerce release requires a separate implementation and review of:

1. Product identifiers and validated product data
2. Server-side price and stock source of truth
3. Cart persistence and order creation
4. Secure customer-data handling
5. Payment-provider integration and payment verification
6. Order status and administrative workflows
7. Privacy, security, accessibility, and operational testing

Changing src/config/site.ts to enable commerce is not an approved launch procedure.

## Content integrity

All existing product information and images were declared sample content by the owner. Until verified content is supplied:

- Do not publish prices, ratings, review counts, stock claims, certifications, delivery promises, warranties, business history, customer counts, or contact details as facts.
- The showcase labels current catalogue and gallery assets as samples.
- Contact channels remain placeholders.
- noindex, nofollow remains enabled until real content and launch readiness are confirmed.

## Repository and deployment

- Repository: Mohamad-haghi/skate-shop-new
- Repository visibility remains public by owner decision.
- SEO work is isolated on branch seo-foundation, based on showcase-v1.
- Existing showcase and main branches are not changed by this SEO documentation work.
- No domain or paid hosting is being purchased in this phase.
- Do not change repository visibility or deployment settings without a separate explicit instruction.

## Release checklist

- [ ] Replace sample product names, copy, and images with approved real content
- [ ] Confirm business name, contact number, social accounts, and contact channels
- [ ] Verify all product images and descriptions
- [ ] Review mobile and desktop layouts
- [ ] Run production build and resolve warnings/errors
- [ ] Test navigation, filters, search, modal behavior, and image loading
- [ ] Confirm SEO metadata and remove noindex only at the owner's launch decision
- [ ] Before public business launch, make repository private if the owner still wants that policy
- [ ] Select hosting/domain and verify deployment path/base URL
- [ ] Keep commerce disabled unless the future commerce checklist is completed

## Technical hardening progress

- Added TypeScript compiler and React type definitions.
- Added strict TypeScript configuration in tsconfig.json.
- Showcase CI runs TypeScript validation before the production build.
- Added keyboard focus containment, Escape-to-close behavior, focus restoration, and background scroll locking for the mobile navigation and product dialog; reduced-motion preferences are respected.
- Verified that all 14 referenced showcase image files exist in public/.
- Automated unit coverage includes catalogue filtering, Persian and English search, Arabic/Persian character normalization, combined filters, and showcase-only release flags.
- CI runs dependency audit, unit tests, TypeScript validation, and production build using the committed lockfile.
- Browser-level interaction testing has not yet been added; no browser-test result is claimed.
- Visual review and temporary preview deployment remain deferred until the owner requests them.

## Admin management direction

- Decision: retain the React showcase frontend and use a dedicated WordPress + WooCommerce backend for mobile-friendly product administration.
- The backend is not yet created or connected. Existing connected WordPress installations belong to other projects and must not be reused.
- Planned product sync uses WooCommerce's public read-only Store API. Privileged credentials must never be embedded in the React frontend or public repository.
- Keep catalog-only behavior: no cart, checkout, orders, payments, customer accounts, public prices, or public stock claims unless separately approved.
- A dedicated PHP/WordPress host and database are required; do not purchase or provision hosting/domain without explicit owner approval.
- Detailed implementation plan: docs/ADMIN_MANAGEMENT_ARCHITECTURE.md.

### Hosting assessment (2026-12-31)

- WordPress.com Free cannot install plugins, so it cannot host the required WooCommerce backend on that plan.
- Render Free is unsuitable for a persistent WordPress store because its free web services spin down and local files are ephemeral.
- No backend hosting has been provisioned. Do not reuse another project's hosting or purchase a new plan without explicit owner approval.
- Details: docs/HOSTING_ASSESSMENT.md.

## WooCommerce catalog adapter preparation

- Added src/data/woocommerce.ts: typed mapping from the public WooCommerce Store API product response into the existing React showcase product model.
- Added src/data/woocommerce.test.ts: tests for field/category mapping, missing fields, plain-text descriptions, HTTPS-only image validation, public endpoint use, pagination, and API errors.
- Adapter pagination follows X-WP-TotalPages and requests batches of 100, with a hard limit to prevent unbounded requests.
- Unknown category slugs map to uncategorized rather than being incorrectly shown as accessories.
- The adapter remains intentionally unwired into the live showcase. The sample catalog and public behavior remain unchanged until a dedicated backend exists and integration testing is possible.
- No WordPress site, hosting, domain, credentials, or paid service was created or purchased.

## SEO foundation (2026-12-31)

- Added docs/SEO_STRATEGY.md with current-state audit, keyword research framework, target architecture, technical requirements, content quality standards, measurement plan, and phased delivery gates.
- Confirmed current noindex,nofollow is intentional because current content is sample-only.
- Confirmed product modal and filter state do not yet provide dedicated crawlable product/category URLs.
- Confirmed no robots.txt or XML sitemap exists in the showcase branch; do not generate an indexable sitemap until canonical domain and real indexable URLs are ready.
- Market geography, language scope, canonical domain, verified business details, and actual catalogue inventory remain decisions required before final keyword mapping and local SEO.
- No public indexation settings or current website behavior were changed in this SEO planning phase.


### SEO research update (2026-12-31)

- Owner confirmed nationwide Iran as the target market and Persian as the only site language.
- Added first-pass qualitative keyword clusters and intent-to-page mapping to docs/SEO_STRATEGY.md.
- Reviewed public competitor structures: Desire (direct specialist); SFLY (broader skate specialist with skateboard products); Skate Bazar and Skate Iran Ski (broader/indirect competitors).
- No search-volume, CPC, difficulty, traffic, ranking, or sales metrics are claimed; these require separate measurement/data.
- Strategy prioritizes skateboard-specific intent and avoids conflating it with inline/roller-skate searches.
- SEO research remains documentation-only. noindex remains enabled; no sitemap, live metadata, public behavior, or deployment settings were changed.


## SEO-ready architecture foundation update (2026-12-31)

- Expanded docs/SEO_STRATEGY.md with proposed stable route patterns for home, categories, products, guides, and verified business pages.
- Defined the page-level SEO metadata contract, initial-HTML rendering requirements, canonical and 404 behavior, sitemap eligibility rules, and product-editor SEO workflow.
- Added automated acceptance criteria for metadata uniqueness, canonical correctness, environment-specific noindex, sitemap eligibility, crawlable links, direct route loading, 404s, and structured data.
- These are architecture requirements, not claims of completed route/rendering implementation. Current showcase remains sample-only and noindex.
- No live metadata, public routes, sitemap, robots settings, deployment, or indexing state was changed.
