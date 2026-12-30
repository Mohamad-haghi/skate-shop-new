# Skate Shop — WooCommerce Catalog Adapter

Last updated: 2026-12-31

## Current implementation

- `src/data/woocommerce.ts` defines the typed public product model and maps WooCommerce Store API products into the existing React showcase model.
- `src/data/woocommerce.test.ts` covers category mapping, optional fields, description text handling, HTTPS enforcement, public endpoint selection, and API error handling.
- The adapter calls only `GET /wp-json/wc/store/v1/products?per_page=100`.
- No WooCommerce admin credentials, REST API consumer keys, application passwords, or privileged tokens are used or expected.

## Category slug contract

Create WooCommerce product categories with these slugs to match the current showcase filters:

| WooCommerce slug | Showcase category |
| --- | --- |
| `decks` | دک و ست کامل |
| `shoes` | کفش |
| `wheels` | چرخ |
| `protection` | تجهیزات ایمنی |
| `apparel` | پوشاک |
| `accessories` | لوازم جانبی |

The adapter also recognizes a small set of common English aliases. Products with an unrecognized category currently fall back to `accessories`; review category slugs before connecting a real catalog.

## Deliberate limitations

- The adapter is not yet wired into `ShowcaseApp.tsx`; the public site remains on its current local sample catalog.
- No WordPress/WooCommerce backend exists for this project yet, so live API, CORS, image persistence, and mobile admin workflows cannot yet be integration-tested.
- The current request retrieves up to 100 products in one request. Pagination must be added before a catalog can exceed that count.
- Product prices, sale prices, stock status, cart data, and checkout fields are intentionally not mapped into the showcase model.
- Descriptions are converted to plain text and are rendered as text, not trusted HTML.
- The fallback image is a temporary local sample image and must be replaced or explicitly approved before real catalog launch.

## Next integration steps

1. Build and test a small dedicated WordPress/WooCommerce backend.
2. Confirm exact category slugs, API response shape, HTTPS, CORS, and media URLs.
3. Add a validated public catalog URL configuration and loading/empty/error states.
4. Connect the adapter while preserving local sample mode when no backend URL is configured.
5. Test product publish, edit, unpublish, and image replacement from a mobile browser.
6. Keep commerce disabled and prices/stock hidden unless separately approved.
