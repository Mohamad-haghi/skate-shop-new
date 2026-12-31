# Skate Shop Catalog Manager

A small Persian, mobile-first WordPress admin plugin for managing a WooCommerce product catalogue.

## Current scope

- Persian admin page with a compact dashboard, searchable product list, category/status filters, and 30-item pagination.
- Create/edit WooCommerce products.
- Draft, publish (only when the user has `publish_products`), and archive products. Permanent deletion / trash-and-restore controls are not implemented in this initial version.
- Assign existing product categories and create new categories.
- Set product name, slug, SKU, technical attributes, short/full description, featured image, drag-sortable gallery, product-specific primary and per-gallery-image alt text, SEO title and meta description.
- Show a preview link for published products.
- A dedicated `catalog_manager` role with limited product/media/category capabilities. Its capability allowlist is synchronized on WordPress initialization, including existing roles, and unexpected capabilities are removed.
- Nonce verification, server-side capability checks, input sanitization, output escaping, image-only attachment validation, and controlled use of the shared media library.
- Authenticated REST API write requests are denied for catalog managers so product, category, or media changes must pass through the purpose-built interface and its validation.

## Explicitly out of scope

This plugin does not implement or enable cart, checkout, payment, orders, customer accounts, public prices, stock display, inventory claims, or commerce workflows. It does not configure site-wide SEO, canonical URLs, redirects, sitemap, hosting, backups, or two-factor authentication.

## Requirements

- WordPress 6.4+
- PHP 8.0+
- WooCommerce installed and active
- HTTPS and persistent media storage for real use

## Installation (when a dedicated Skate Shop WordPress site exists)

1. Zip the `skate-shop-catalog-manager` directory.
2. In the dedicated site's WordPress dashboard, open Plugins → Add New → Upload Plugin.
3. Upload and activate the ZIP.
4. Create an individual user and assign the **مدیر کاتالوگ** role.
5. Sign in as that user on a mobile browser. The user is redirected to **مدیریت کاتالوگ**.
6. Test draft creation, image upload, category assignment, publish/unpublish, and access restrictions before adding real catalogue content.

Do not install this plugin on another project's WordPress site. Do not put administrator credentials or private API keys in this repository or the React frontend.

## Known limitations of this initial implementation

- This is an initial implementation, not a production-certified plugin.
- The category selector assigns existing categories; category creation is available in the manager page. Rename/delete category operations remain with a site administrator.
- Gallery images can be selected, removed, reordered by drag-and-drop, and given product-specific alt text. Publishing requires alt text for the primary image and every selected gallery image. Touch sorting and editing must still be verified on iPhone.
- Product attributes are stored through WooCommerce CRUD and checked with a post-save read-back; runtime behavior still needs an isolated WooCommerce test.
- SEO values are saved as product metadata; integration with a particular SEO plugin's metadata contract is not implemented.
- Changing an already-published slug displays a warning but does not create a redirect automatically.
- The role is intentionally narrow, but actual WordPress/WooCommerce capability behavior, admin-AJAX/media behavior, and the shared-media authorization policy must be tested on the chosen dedicated site before use.
- No PHP runtime, WordPress instance, WooCommerce instance, or mobile end-to-end environment was available during repository preparation. Do not treat static review as runtime/security acceptance.

## Security and release gate

Before real use, run PHP lint and WordPress coding/security checks, install on an isolated test site, verify role capabilities and media uploads, test CSRF/unauthorized access, and run mobile end-to-end tests. Keep the frontend catalogue release disabled until the owner approves the backend connection and content.
