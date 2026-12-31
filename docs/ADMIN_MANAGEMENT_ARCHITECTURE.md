# Skate Shop — Admin Management Architecture

Last updated: 2026-12-31

## Decision

Use WordPress + WooCommerce as the product-management backend while retaining the existing React/Vite/TypeScript frontend on the `showcase-v1` branch.

The owner's routine workflow should be available from the standard Persian WordPress dashboard on mobile. No routine product edits should require GitHub or source-code changes.

## Important separation

- Frontend: `https://mohamad-haghi.github.io/skate-shop-new/` (current GitHub Pages showcase).
- Backend: not created or connected yet.
- Connected WordPress sites inspected on 2026-12-31 did not include a Skate Shop site. The visible connected sites belong to other projects; do not reuse or modify them for Skate Shop.
- No hosting, domain, paid plan, or new service has been purchased or provisioned for this work.

## Planned owner workflow

Use the WordPress dashboard (`/wp-admin`) to:
- Create, edit, draft, publish, and unpublish products.
- Manage product categories and tags.
- Upload and replace product images.
- Edit product names, descriptions, attributes, and gallery images.
- Maintain stock fields for future use, without presenting stock claims publicly until approved.
- Later, if separately authorized, manage orders and commerce operations.

## Integration design

- WooCommerce is the source of truth for product records and media.
- The React frontend reads published catalog data through WooCommerce's public Store API (read-only public product/catalog endpoints).
- Do not place WordPress administrator credentials, WooCommerce REST consumer secrets, application passwords, or other privileged tokens in frontend JavaScript, GitHub Pages assets, or public repository files.
- If a future feature needs privileged writes or private customer data, it must use a server-side component with authentication and authorization; never expose privileged API credentials in the browser.
- Map the WooCommerce product schema into a small, explicit frontend catalog model. Preserve the current Persian RTL presentation and existing product-card/detail/gallery behavior.
- Keep the frontend in showcase mode: no cart, checkout, order submission, customer accounts, payments, or public stock claims.
- Prices remain hidden unless the owner explicitly approves displaying them.
- Keep `noindex,nofollow` until real product content and launch conditions are approved.

## Hosting requirements

A WordPress + WooCommerce backend requires a PHP-compatible WordPress host, a database, HTTPS, and persistent media storage. GitHub Pages cannot host WordPress/PHP or its database.

Do not provision or purchase hosting, a domain, or a paid plan without the owner's explicit approval. First compare available free/low-cost options and their limits, especially sleep/availability, persistent storage, media uploads, database limits, backups, and support for WordPress cron and updates.

## Implementation gates

1. Select/approve a dedicated Skate Shop WordPress host and site.
2. Install WordPress and WooCommerce; configure Persian language, timezone, secure administrator access, and catalog-only behavior.
3. Add a small, controlled sample catalog and verify product/category/media APIs.
4. Implement a typed frontend data adapter and loading/empty/error states on `showcase-v1`.
5. Test product create/edit/unpublish and image replacement from a mobile browser; confirm frontend reflects changes without a code commit.
6. Verify CORS, HTTPS, API exposure, dependency/security checks, and accessibility.
7. Only after explicit owner approval, consider real product data, public indexing, domain changes, or any commerce capability.

## Non-goals for this phase

- No migration of the current React design to a WordPress theme.
- No activation of legacy commerce code.
- No checkout, payments, shipping configuration, customer accounts, or order processing.
- No changes to `main`, no merge of PR #2, and no public launch decision.
- No reuse of Aveltra or other project's WordPress installations, hosting, databases, or credentials.


## 2A. Day-to-day manager panel requirements

The manager should be able to perform routine catalog work from an iPhone or other mobile browser without editing code or using GitHub.

### Daily product tasks

- View a searchable, filterable product list with clear Draft / Published / Unpublished status.
- Add a product using a short Persian-language form.
- Edit name, short and full description, category, product images/gallery, attributes/specifications, and visibility.
- Upload, replace, reorder, and remove gallery images.
- Preview a product before publishing.
- Save as draft, publish, unpublish, or archive without deleting historical content by accident.
- Find products by name, SKU, category, and status.
- See clear success/error messages and validation next to the relevant field.

### Product editor fields

Required for a publish-ready product:
- Product name.
- Stable unique slug.
- At least one approved product image with meaningful alternative text.
- Category that exists and is actually offered.
- Original, useful Persian short description and product details.
- Only verified specifications (for example deck width/length, material, wheel diameter/hardness, truck width, bearing specification, compatibility, or skill level where applicable).

Optional fields:
- SKU/internal reference.
- Additional gallery images.
- Brand and model, only when verified.
- Attributes/specifications relevant to that product type.
- SEO title and meta description.
- Image alt text for every meaningful image.
- Related products, only when relationship is genuine.

Catalog-only policy:
- Price, sale price, stock quantity/status, cart, checkout, orders, payments, and customer records stay hidden/disabled in the public React site unless the owner separately approves a commerce release.
- Internal stock fields may be retained in the backend for future planning, but must not leak through the public adapter or UI.

### Mobile-first manager experience

A small custom WordPress plugin or a carefully configured dashboard should provide:
- A simplified Persian landing screen with large actions: «افزودن محصول»، «مدیریت محصولات»، «دسته‌بندی‌ها».
- A product list with search and status filters.
- A single-column editor that works on narrow screens, with image upload controls sized for touch.
- A clear save/publish bar that remains easy to reach on mobile.
- Confirmation before destructive actions; prefer archive/unpublish over permanent deletion.
- No unnecessary WooCommerce marketing panels, analytics, setup nags, or unrelated menu items in the routine manager workflow.
- Desktop WordPress/WooCommerce administration remains available for advanced maintenance.

### Roles and permissions

- Use individual named accounts for people who manage the catalog; do not share one administrator password.
- Site owner retains Administrator access.
- Routine catalog manager receives only the minimum capabilities needed to create/edit/publish products and manage product categories/media.
- Do not grant plugin/theme installation, user administration, settings, payment, order, or security configuration capabilities to routine catalog managers unless separately required and approved.
- Enforce server-side WordPress capability checks and nonce/CSRF protection for every custom write action.
- Require HTTPS and strong authentication; enable a supported second factor when the chosen host/setup supports it.
- Do not expose admin routes or credentials in the React frontend.

### Product SEO inside the manager

The product editor should include a compact «سئوی محصول» section:
- SEO title (with a suggested fallback from product name).
- Meta description (with guidance to write a useful summary).
- URL slug, with a warning if changing an already-published slug.
- Image alternative text.
- A plain-language readiness checklist.
- Preview of how the product may appear in search results.

The manager should not have to configure canonical tags, robots.txt, sitemap, schema JSON, or redirects manually. Those are system-level responsibilities.

### Product lifecycle and safety

Recommended states:
1. Draft — manager can edit; not visible in public catalogue or sitemap.
2. Published — appears in public catalogue only when catalog connection and release flag are enabled.
3. Unpublished — removed from public catalogue but retained for editing.
4. Archived — retained for records and excluded from public output.

A product must not be publicly exposed merely because it exists in WooCommerce; publication status and a separate site-level catalog release flag must both allow it.

### Acceptance tests for the admin panel

The panel is not ready until all of these are verified from a mobile browser:
- Manager can sign in securely and sees only permitted menu/actions.
- Create a draft product, save it, reopen it, and edit it.
- Upload a new image, replace the main image, reorder gallery, and verify media persists.
- Publish and verify only approved fields appear in the public catalogue.
- Edit a published product and confirm changes appear without a frontend code commit.
- Unpublish and confirm the item disappears from public catalogue and sitemap eligibility.
- Attempt unauthorized actions and confirm server-side denial.
- Confirm no prices, stock claims, private notes, or admin-only fields leak into public responses.
- Confirm product changes do not activate cart, checkout, payments, or order features.

### Implementation boundary

The WooCommerce Store API adapter already prepared on `admin-catalog-integration` is read-only and public. It is not an admin API and does not itself create a management panel. The custom mobile manager experience remains to be implemented and integration-tested after a dedicated WordPress/WooCommerce backend exists. No other project's WordPress site may be reused.
