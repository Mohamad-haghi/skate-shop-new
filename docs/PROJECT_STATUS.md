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
- Current work is isolated on `showcase-v1` and the new `admin-catalog-integration` branch.
- No domain or paid hosting is being purchased in this phase.
- Do not change repository visibility or deployment settings without a separate explicit instruction.

## Technical hardening progress

- Added TypeScript compiler and React type definitions.
- Added strict TypeScript configuration in `tsconfig.json`.
- Showcase CI validates TypeScript, runs unit tests, audits dependencies, checks referenced image assets, and builds the production bundle.
- Added keyboard focus containment, Escape-to-close behavior, focus restoration, and background scroll locking for the mobile navigation and product dialog; reduced-motion preferences are respected.
- Automated unit coverage includes catalogue filtering, Persian and English search, Arabic/Persian character normalization, combined filters, and showcase-only release flags.
- A committed npm lockfile and Dependabot configuration support reproducible installs and dependency update monitoring.
- Browser-level interaction testing has not yet been added; no browser-test result is claimed.
- Visual review and temporary preview deployment remain deferred until the owner requests them.

## Admin management direction

- Decision: retain the React showcase frontend and use a dedicated WordPress + WooCommerce backend for mobile-friendly product administration.
- The backend is not yet created or connected. Existing connected WordPress installations belong to other projects and must not be reused.
- Planned product sync uses WooCommerce's public read-only Store API. Privileged credentials must never be embedded in the React frontend or public repository.
- Keep catalog-only behavior: no cart, checkout, orders, payments, customer accounts, public prices, or public stock claims unless separately approved.
- A dedicated PHP/WordPress host and database are required; do not purchase or provision hosting/domain without explicit owner approval.
- Detailed implementation plan: [ADMIN_MANAGEMENT_ARCHITECTURE.md](ADMIN_MANAGEMENT_ARCHITECTURE.md).

### Hosting assessment (2026-12-31)

- WordPress.com Free cannot install plugins, so it cannot host the required WooCommerce backend on that plan.
- Render Free is unsuitable for a persistent WordPress store because its free web services spin down and local files are ephemeral.
- No backend hosting has been provisioned. Do not reuse another project's hosting or purchase a new plan without explicit owner approval.
- Details and official references: [HOSTING_ASSESSMENT.md](HOSTING_ASSESSMENT.md).

## WooCommerce catalog adapter preparation

- Added `src/data/woocommerce.ts`: typed mapping from the public WooCommerce Store API product response into the existing React showcase product model.
- Added `src/data/woocommerce.test.ts`: tests for field/category mapping, missing fields, plain-text descriptions, HTTPS-only image validation, public endpoint use, pagination, and API errors.
- Adapter pagination now follows `X-WP-TotalPages` and requests batches of 100, with a hard limit to prevent unbounded requests.
- Unknown category slugs map to `uncategorized` rather than being incorrectly shown as accessories.
- External product images must use HTTPS; invalid or insecure image URLs use the temporary local fallback.
- The adapter remains intentionally unwired into the live showcase. The sample catalog and public behavior remain unchanged until a dedicated backend exists and integration testing is possible.
- No WordPress site, hosting, domain, credentials, or paid service was created or purchased.
- The exact API contract and limitations are documented in [WOOCOMMERCE_CATALOG_ADAPTER.md](WOOCOMMERCE_CATALOG_ADAPTER.md).


## Mobile product manager foundation (2026-12-31)

- Expanded docs/ADMIN_MANAGEMENT_ARCHITECTURE.md with the day-to-day mobile catalog manager requirements, product lifecycle, role permissions, SEO fields, security boundaries, and acceptance tests.
- Added docs/ADMIN_PANEL_UX_SPEC.md describing the Persian mobile-first dashboard, product list, add/edit flow, image handling, publication states, and definition of done.
- The planned manager is not yet implemented or deployed: no dedicated Skate Shop WordPress/WooCommerce backend exists. The public read-only Store API adapter is not an admin interface.
- Next implementation gate: dedicated backend selection/approval, then build the simplified manager experience and test add/edit/publish/unpublish/image updates from an iPhone browser.
- No other project's WordPress installation may be reused; no hosting or paid service has been provisioned.


## Initial WordPress catalog manager plugin (2026-12-31)

- Added `wordpress-plugin/skate-shop-catalog-manager/`: an initial Persian, mobile-oriented WooCommerce catalog-management plugin.
- Current code includes a compact dashboard/list, product create/edit, draft/publish/archive state, category assignment and creation, featured image and gallery selection, primary image alt text, SKU, descriptions, and product SEO metadata fields.
- Added a dedicated limited `catalog_manager` role; write handlers verify WordPress nonces and server-side capabilities.
- Plugin is prepared in source only. It has not been installed on a WordPress site; no dedicated Skate Shop backend exists.
- No PHP lint/runtime, WordPress integration, WooCommerce integration, mobile end-to-end, or independent security test has been run. The plugin is not approved for production use.
- Known missing pieces: per-gallery-image alt-text editor, integration with a specific SEO plugin's metadata contract, automatic redirects after published slug changes, and deeper capability hardening/verification. Product attributes/specifications, SKU-aware search, published-product preview link, and drag-and-drop gallery ordering have been added to the initial source but remain runtime-unverified. Existing gallery initialization was corrected to load saved media IDs and URLs.
- No other project's WordPress installation may be reused. No hosting, domain, or paid service has been purchased or provisioned.
- Next gate: static review and automated PHP checks where possible, then install only on a dedicated isolated test backend after that backend is separately approved.

- Added `.github/workflows/php-plugin-lint.yml` to run PHP syntax lint for plugin PHP files on relevant pushes and pull requests. A workflow file is configured; no completed run result is claimed yet.
- Latest source hardening: product list now paginates at 30 items per page; featured/gallery attachment IDs are checked as images and against the catalog image-use policy; the manager can select shared-library images without receiving permission to edit attachment records; product-specific primary-image alt text no longer overwrites the shared attachment alt field.
- The new commits are on `admin-panel-plugin`; PR #5 remains draft and unmerged. GitHub returned no workflow runs for the latest commits, so PHP lint remains unverified.

- Follow-up static review: fixed the gallery script dependency order by attaching the inline script after `jquery-ui-sortable` loads. This addresses a likely runtime ordering issue in drag-sort initialization; it remains unverified in a live WordPress browser.
- Clarified that archive is available but product trash/restore or permanent deletion controls are not implemented. No destructive delete operation was added.
- Checked GitHub Actions runs for the latest plugin commit; no runs were returned, so PHP syntax validation is still pending.

### PHP syntax validation update (2026-12-31)

- The first PHP lint run exposed two actual parse errors in the plugin: PHP interpolated jQuery dollar expressions inside a double-quoted JavaScript string, and the archived-status query contained an extra quote.
- Fixed the embedded JavaScript by returning it as a PHP nowdoc, and corrected the archived-status constant in the product query.
- GitHub Actions run for commit `720901089ca607771a2709a6621f542856bb520b` completed successfully: PHP 8.2 syntax lint passed for all PHP files under `wordpress-plugin/`.
- This is syntax validation only. It does not establish WordPress/WooCommerce runtime compatibility, capability correctness, media behavior, or mobile usability. The plugin remains uninstalled and not production-ready.
- PR #5 remains draft and unmerged; no changes were made to `main`, the live showcase, or any other project's WordPress installation.

### Product save-path hardening (2026-12-31)

- SKU writes now use WooCommerce's `WC_Product::set_sku()` and `save()` instead of direct `_sku` post-meta writes. This keeps WooCommerce's product lookup data synchronized; duplicate-SKU pre-validation remains in place.
- Product category assignment now explicitly checks the `assign_product_terms` capability and handles a `WP_Error` returned by `wp_set_object_terms()`.
- GitHub Actions PHP 8.2 syntax lint passed for commit `49a54ab18eae41bdd5c0eeebbd894bde6bd686bb` (run 52919207313).
- These changes are still static/source-level only. WooCommerce CRUD behavior, category permissions, rollback after partial failures, and mobile flows have not been runtime-tested.


### Public catalog metadata contract and save-failure guard (2026-12-31)

- Added a WooCommerce Store API product extension under the public namespace `skate-shop-catalog-manager`. It returns only product-specific SEO title, SEO description, and primary-image alt text for published products; it does not expose manager data or credentials.
- Updated the read-only React adapter's data types and mapping to consume those extension fields, with safe fallbacks to the public product name, description, and image alt text.
- Added adapter unit coverage for the extension mapping. The adapter is still not wired into the live showcase, so these fields are not yet rendered as page metadata or accessibility attributes.
- Hardened the product save path: if WooCommerce CRUD saving throws or the product object cannot be loaded, the product is forced back to draft to reduce the risk of leaving a partially saved product public.
- PHP lint initially failed on the first Store API extension commit because the fully-qualified PHP class name was over-escaped. The namespace syntax was corrected in commit `dbabdf7c3724781f20e2dbe144a0ecebb0f47c03`; no successful lint run for that corrected commit has been confirmed yet.
- SEO metadata is exposed as public API data only; it is not automatically written into HTML title/meta tags or integrated with an SEO plugin. Per-gallery-image alt text remains unimplemented.
- No WordPress/WooCommerce runtime, API response, TypeScript/Vitest, or mobile tests have been run in this turn. PR #5 remains draft and unmerged.


### Publish-after-save safeguard (2026-12-31)

- Product create/update now writes the WordPress post as a draft first. WooCommerce CRUD, category assignment, media references, gallery, and product-specific metadata are saved before the requested final status is applied.
- If any earlier step fails, the product remains non-public; if the final status transition fails, the code explicitly returns it to draft.
- PHP 8.2 syntax lint passed for this latest plugin change, commit `26ac772291e6ba2b404d037e4eae44bfff74e9eb`, GitHub Actions run 52935072438.
- This remains syntax-only validation; database failure injection, WordPress/WooCommerce integration, and permission behavior are not runtime-tested.


### Security and gallery accessibility follow-up (2026-12-31)

- Hardened category creation so it requires both the catalog-manager access gate and `manage_product_terms`, in addition to its action-specific nonce.
- Expanded the product save verification: category assignments are read back and compared; featured-image selection, gallery IDs, SKU persistence, and product-specific metadata are verified before the requested publication state is applied. Failures keep the product in draft.
- Moved WooCommerce product loading, attribute assignment, SKU assignment, and CRUD save inside the guarded exception path; the SKU is read back through WooCommerce CRUD.
- Added per-gallery-image alternative text fields to the mobile gallery editor. Each value is stored as product-specific metadata keyed by attachment ID, so shared media attachment alt text is not overwritten.
- Publishing now requires alt text for the primary image and each gallery image. Draft products may be saved with incomplete alt text.
- The Store API extension now exposes gallery alt text only for published products, as a list of attachment IDs and their product-specific alt text. The React adapter maps this data into `galleryImageAlts`; unit coverage checks the mapping and sanitization.
- Corrected the Store API schema callback to return custom fields under the required `properties` key, matching WooCommerce's ExtendSchema contract. Official reference: [Available extensible endpoints](https://developer.woocommerce.com/docs/apis/store-api/extending-store-api/available-endpoints-to-extend/) and [Exposing your data](https://developer.woocommerce.com/docs/apis/store-api/extending-store-api/extend-store-api-add-data/).
- PHP 8.2 lint passed for the preceding code state in run 52935763175. The later schema wrapper and final UI polish commits still need their own lint confirmation. No WordPress/WooCommerce runtime, API contract, Vitest, or mobile tests have been run.
- Remaining security validation: runtime capability tests for role boundaries, upload/media permissions, WordPress nonce/CSRF behavior, and failure injection against database/CRUD errors. The source-only plugin is not production-ready.


### Final static review additions (2026-12-31)

- The gallery image selector now rejects non-attachment IDs, non-image attachments, and trashed media. The public Store API callback also skips gallery IDs that are no longer valid images.
- The gallery editor renders a separate alt-text field for each image, preserves values when reordering, and submits the values keyed by attachment ID. Values are sanitized and limited to the currently selected gallery images before storage.
- The Store API schema callback was corrected to wrap the custom fields in `properties`, as required by WooCommerce ExtendSchema. The product endpoint callback receives the product object, and its extension is available under the plugin namespace's `extensions` key.
- The latest PHP source includes the above schema, gallery, attachment, and save-path changes. The most recent confirmed PHP lint run is still run 52935763175 on the preceding code state; a separate lint result for the newest PHP commits has not been confirmed.
- No TypeScript/Vitest, WordPress/WooCommerce runtime, API response, permission-boundary, or iPhone interaction tests have been run. The plugin remains a draft source artifact and must not be installed on a live store before isolated runtime testing.


### Input validation and WooCommerce attribute verification (2026-12-31)

- Added scalar-shape validation for product POST fields and explicit validation of category arrays and per-gallery alt-text values. Malformed nested values are rejected before reaching sanitizers or WooCommerce CRUD.
- Added a fail-closed draft fallback helper that verifies the product actually returned to draft; if the fallback cannot be confirmed, the handler raises a critical error instead of implying safety.
- Added post-save read-back verification for custom WooCommerce product attributes, alongside the existing SKU verification.
- Corrected the plugin README to reflect the implemented per-gallery-image alt-text editor and the remaining iPhone touch/runtime verification requirement.
- These are source-level changes on `admin-panel-plugin` only. No PHP lint run for this latest commit, WordPress/WooCommerce runtime test, capability-boundary test, or mobile test has yet been confirmed.


### Admin boundary and save fail-closed review (2026-12-31)

- Replaced the blanket authenticated admin-AJAX bypass for the `catalog_manager` role with an explicit allowlist limited to WordPress media actions: `query-attachments`, `get-attachment`, and `upload-attachment`. Other AJAX actions are denied; allowed actions also require `upload_files` and retain WordPress core nonce/capability checks.
- Hardened manager query parameters against nested/non-scalar values.
- Product creation now rejects a non-positive insert result, not only a `WP_Error`.
- All detected partial-save fallback paths use the shared `force_draft()` helper and verify the resulting status.
- The manager role remains limited to catalog/media/category capabilities; it is not granted `manage_options`, user management, plugin/theme management, WooCommerce settings, order, customer, or payment capabilities.
- GitHub Actions run `52941648966` for commit `0ab49ce` completed successfully: PHP 8.2 setup and the `php -l` step for all plugin PHP files passed. No runtime WordPress/WooCommerce or AJAX integration test has been performed.


### REST API write-boundary hardening (2026-12-31)

- Added a `rest_pre_dispatch` guard for authenticated users with the `catalog_manager` role. It rejects REST API methods other than GET/HEAD/OPTIONS with HTTP 403, while leaving public read-only Store API access intact.
- Rationale: WordPress core product/media REST routes can provide alternate mutation paths that do not pass through the custom catalog editor's required image-alt, product-save verification, and fail-closed publication flow. The dedicated manager page uses nonce-protected admin form handling and WordPress core media AJAX instead.
- This is a source-level boundary only. It still requires runtime tests to confirm WordPress media picker/upload compatibility and verify REST read/write behavior on the isolated WordPress + WooCommerce environment.
- Code commit: `9567bcc06a68d894a2cf39298b4adddc2387273a`. No merge or main-branch change.


### Catalog manager role synchronization (2026-12-31)

- Added `ensure_catalog_manager_role()` and run it during WordPress initialization as well as plugin activation.
- The role is reconciled against an explicit capability allowlist. Existing role records are updated after plugin upgrades, and capabilities outside the allowlist are removed to prevent stale or accidentally added privileges.
- The allowlist remains limited to read, media upload, product edit/publish, and product category management capabilities. No delete, settings, users, plugins, themes, orders, customers, or payment capabilities are granted.
- Code commit: `a28905d41897a43f927b78507752ec014cf54a76`. Runtime capability tests still require the isolated WordPress + WooCommerce environment.


### Shared media library browsing (2026-12-31)

- Added an `ajax_query_attachments_args` filter for catalog managers with `upload_files` to remove WordPress's author-only media query restriction. This lets the manager browse existing shared-library attachments without granting broad `edit_others_posts` or attachment edit/delete capabilities.
- The media picker remains a selection interface; the product save handler independently validates each selected attachment as an existing, non-trashed image. Product-specific alt text remains stored on the product, not the shared attachment.
- Runtime verification is still required for the exact WordPress core media AJAX behavior and the iPhone media picker.
- Code commit: `d6d8bc832960dad053e84da64596d2bcceec7ba6`.


### Final publication-state verification (2026-12-31)

- Unified all detected partial-save fallback paths to use `force_draft()`, which checks that WordPress actually returned the product to draft.
- After requesting the final publish/archive/draft state, the save handler now reads the product status back and compares it with the requested state. A mismatch triggers the verified draft fallback and an error instead of showing a successful save.
- Code commit: `37a071b88ade4ddfb7e07b73a6340de395333282`.
- PHP lint for this commit is pending. WordPress/WooCommerce runtime behavior, database failure injection, and mobile testing remain unverified.


### Catalog adapter automated checks (2026-12-31)

- Added `.github/workflows/catalog-adapter-checks.yml` on `admin-panel-plugin`.
- For adapter and frontend TypeScript changes, the workflow installs the committed npm lockfile, runs `tsc --noEmit`, executes Vitest, and builds the showcase using Node.js 22.
- Workflow commit: `bea82bbdca11f489ad4912c3fa78aa046a64ebc6`.
- The workflow has been added but its first run has not yet been verified. No test or build success is claimed until GitHub Actions reports completion.


### Catalog adapter CI result (2026-12-31)

- The first run of the new workflow exposed invalid escaped template-literal delimiters in `src/data/woocommerce.ts`; the TypeScript check correctly failed before tests/build ran.
- Corrected the endpoint and error-message template literals in code commit `99f8ce7e22f05cab55356a2c09bbef6c4231fe04`.
- Pull-request validation run `53017650392` completed successfully: locked dependency installation, `tsc --noEmit`, all Vitest unit tests, and Vite production build passed.
- PHP lint also passed on the same PR head in run `53017650424`.
- These checks validate the React adapter and source syntax. They do not substitute for a live WordPress/WooCommerce integration or browser/mobile runtime test.


### Store API payload validation follow-up (2026-12-31)

- Static review found that the adapter trusted nested JSON shapes after checking only that the top-level response was an array. A malformed product, image, category, extension, or gallery-alt entry could otherwise cause an uncontrolled runtime exception.
- Added runtime shape validation before mapping each product. Malformed product objects and nested structures now fail with controlled, field-specific errors; absent/null optional image and category collections retain safe fallbacks.
- Added Vitest cases for malformed products, images, categories, and gallery-alt metadata.
- The first validation run exposed a missed call-site insertion: TypeScript passed, but one new test caught that the validator was not invoked by `mapWooProduct`. Added the invocation and reran CI.
- Final PR validation on commit `b3e201b31241ecc5bf5b0de58751a059f91d9f4d`: run `53020926717` passed TypeScript, all Vitest tests, and production build; PHP lint run `53020926689` passed.
- This remains source-level validation. No live Store API, WordPress/WooCommerce runtime, role/nonce boundary, failure-injection, or iPhone browser test has been performed. PR #5 remains draft and unmerged.


### Defensive admin-rendering review (2026-12-31)

- Hardened the catalog manager's category dropdown rendering against a `WP_Error` returned by `get_terms()`, avoiding invalid iteration during a taxonomy/database error.
- Hardened the editor against malformed stored gallery metadata: non-string gallery values now fall back to an empty gallery, and non-scalar stored per-image alt values are ignored rather than cast.
- PHP 8.2 syntax lint passed for commit `dffdd76b200d04cf046874355ba7acd61fce3c11`, GitHub Actions run `53021846261`.
- This change is defensive source hardening only. It does not establish runtime behavior under WordPress database/taxonomy failures or mobile media-picker compatibility.
