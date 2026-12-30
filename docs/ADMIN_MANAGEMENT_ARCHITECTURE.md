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
