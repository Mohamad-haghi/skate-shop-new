# Project Status and Decisions

Last updated: 2026-12-30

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

The project must remain capable of evolving into an online store without rebuilding the presentation layer. The old commerce code is isolated in `src/legacy/LegacyStoreApp.tsx` as a legacy reference, but it is not production-ready and is not exposed in the current experience. A future commerce release requires a separate implementation and review of:

1. Product identifiers and validated product data
2. Server-side price and stock source of truth
3. Cart persistence and order creation
4. Secure customer-data handling
5. Payment-provider integration and payment verification
6. Order status and administrative workflows
7. Privacy, security, accessibility, and operational testing

Changing `src/config/site.ts` to enable commerce is not an approved launch procedure.

## Content integrity

All existing product information and images were declared sample content by the owner. Until verified content is supplied:

- Do not publish prices, ratings, review counts, stock claims, certifications, delivery promises, warranties, business history, customer counts, or contact details as facts.
- The showcase labels current catalogue and gallery assets as samples.
- Contact channels remain placeholders.
- `noindex, nofollow` remains enabled until real content and launch readiness are confirmed.

## Repository and deployment

- Repository: `Mohamad-haghi/skate-shop-new`
- Repository visibility remains public by owner decision.
- The current work is isolated on branch `showcase-v1`.
- No domain or paid hosting is being purchased in this phase.
- GitHub reports Pages as enabled for this repository. The existing `main` branch workflow `.github/workflows/build.yml` can deploy from `react-migration` or manual dispatch; this showcase work has not triggered or modified that deployment workflow. The new showcase CI is build-only.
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
- Added strict TypeScript configuration in `tsconfig.json`.
- Showcase CI runs TypeScript validation before the production build.
- Added keyboard focus containment, Escape-to-close behavior, focus restoration, and background scroll locking for the mobile navigation and product dialog; the mobile navigation is exposed as a modal dialog to assistive technology. Reduced-motion preferences are respected by both Motion animations and CSS transitions.
- Verified that all 14 referenced showcase image files exist in `public/`; a standalone Node.js check now validates every image path referenced by the showcase on each CI run.
- Visual review and temporary preview deployment are intentionally deferred until the owner completes the technical phase and requests visual review.
- Automated unit coverage includes category filtering, Persian and English search, Arabic/Persian character normalization, zero-width non-joiner spacing, combined filters, and showcase-only release flags (9 unit tests total). A separate CI script verifies all referenced showcase image assets exist.
- CI runs a dependency vulnerability audit, unit tests, TypeScript validation, and production build using the committed lockfile.
- An initial dependency audit identified vulnerable Vite/Vitest and transitive packages. Vite, Vitest, and `tar` were updated/pinned; the committed dependency graph passed `npm audit --audit-level=low` with zero reported vulnerabilities at the last successful CI run.
- A committed npm lockfile is present; CI uses `npm ci` with npm caching for reproducible installs.
- Dependabot is configured to check npm dependencies and GitHub Actions weekly and open a limited number of update pull requests.
- Browser-level interaction testing has not yet been added; no browser-test result is claimed. The standalone asset check avoids adding Node type dependencies to the TypeScript application. It remains a technical follow-up before owner-led visual review.

## Admin management direction

- Decision: retain the React showcase frontend and use a dedicated WordPress + WooCommerce backend for mobile-friendly product administration.
- The backend is not yet created or connected. WordPress site discovery on 2026-12-31 did not show a Skate Shop site; connected WordPress installations belong to other projects and must not be reused.
- Planned product sync uses WooCommerce's public read-only Store API. Privileged credentials must never be embedded in the React frontend or public repository.
- Keep catalog-only behavior: no cart, checkout, orders, payments, customer accounts, public prices, or public stock claims unless separately approved.
- A dedicated PHP/WordPress host and database are required; do not purchase or provision hosting/domain without explicit owner approval.
- Detailed implementation plan: [ADMIN_MANAGEMENT_ARCHITECTURE.md](ADMIN_MANAGEMENT_ARCHITECTURE.md).

### Hosting assessment (2026-12-31)

- WordPress.com Free cannot install plugins, so it cannot host the required WooCommerce backend on that plan; its free media storage is 1 GB.
- Render Free is unsuitable for a persistent WordPress store: free web services spin down, local files are ephemeral, and free Postgres expires after 30 days.
- No backend hosting has been provisioned. Do not reuse another project's hosting or purchase a new plan without explicit owner approval.
- Details and official references: [HOSTING_ASSESSMENT.md](HOSTING_ASSESSMENT.md).


## WooCommerce catalog adapter preparation (2026-12-31)

- Added `src/data/woocommerce.ts`: typed mapping from the public WooCommerce Store API product response into the existing React showcase product model.
- Added `src/data/woocommerce.test.ts`: unit tests for field/category mapping, missing fields, plain-text descriptions, HTTPS-only URL validation, public endpoint use, and error responses.
- Added `docs/WOOCOMMERCE_CATALOG_ADAPTER.md`: API contract, category slug requirements, limitations, and next integration steps.
- The adapter is intentionally not wired into the live showcase yet. The current sample catalog and public behavior remain unchanged until a dedicated backend exists and can be integration-tested.
- No WordPress site, hosting, domain, credentials, or paid service was created or purchased.
