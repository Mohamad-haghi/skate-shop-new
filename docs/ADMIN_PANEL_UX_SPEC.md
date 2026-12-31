# Skate Shop — Mobile Admin Panel UX Specification

Last updated: 2026-12-31
Status: approved direction; implementation pending dedicated backend.

## Goal

Give the owner and authorized catalog managers a simple Persian, mobile-first panel for everyday product work. A routine product update must not require GitHub, source code, or developer intervention.

## Main navigation

1. داشبورد
2. محصولات
3. افزودن محصول
4. دسته‌بندی‌ها
5. تنظیمات حساب (only for permitted users)

Keep advanced WooCommerce settings, payments, orders, marketing, plugin management, themes, and user administration out of the routine manager navigation.

## Dashboard

Show only actionable catalog information:
- Total published products.
- Draft products needing completion.
- Recently updated products.
- Quick actions to add a product or find an existing product.

Do not show revenue, order counts, stock warnings, or analytics in catalog-only mode.

## Product list

Each row/card should show:
- Main thumbnail.
- Product name.
- Category.
- Publication state.
- Last updated date.
- Edit action.

Provide search by product name and SKU, and filters by category and state. On mobile, use stacked cards rather than a wide data table.

## Add/edit product flow

1. Enter Persian product name.
2. Confirm or edit the readable URL slug.
3. Select a real category.
4. Add short description and detailed product information.
5. Add verified attributes/specifications.
6. Upload main image and optional gallery images; provide alt text.
7. Optionally complete SEO title and meta description.
8. Preview.
9. Save draft or publish (only if the user has publish permission).

The form should preserve entered data if validation fails and identify exactly which field needs correction.

## Persian SEO helper

Use simple Persian labels:
- «عنوان سئو» — suggested from the product name; editable.
- «توضیحات متا» — concise description for search snippets.
- «آدرس محصول» — readable stable slug; warn before changing a published slug.
- «متن جایگزین تصویر» — describe the actual image, not a list of keywords.
- «پیش‌نمایش گوگل» — approximate preview only; never promise exact display or ranking.

Do not require managers to enter schema markup, canonical URLs, robots directives, sitemap settings, or redirects manually. The system generates these from validated product data and publication state.

## Product status

- Draft: private; excluded from public catalogue and sitemap.
- Published: eligible for public display only when the site-level catalog release flag is enabled.
- Unpublished: removed from public catalogue; retained for editing.
- Archived: retained but excluded from all public output.

## Image management

- Support camera/photo-library upload from mobile.
- Show upload progress and clear failure messages.
- Allow setting/replacing the primary image, ordering gallery images, and removing images.
- Provide a separate product-specific alt-text field for every gallery image; preserve each value when images are reordered.
- Require useful alt text for the primary image and every gallery image before publication. Drafts may be saved while alt text is incomplete.
- Never silently replace a missing image with an unrelated product photo.

## Permissions

- Owner: full administration.
- Catalog manager: create/edit/publish products, categories, and product media only as granted.
- No routine manager access to users, plugins, themes, payment settings, orders, security settings, or site-wide configuration.
- All write actions must be authorized server-side with WordPress capabilities and nonce protection.

## Safety and operational rules

- No public prices or stock claims in catalog-only mode.
- No cart, checkout, payment, customer accounts, or order processing.
- Never put privileged credentials in frontend code or the public repository.
- Require HTTPS, persistent media storage, backups/updates plan, and tested authentication before real use.
- Keep an audit trail of product changes if feasible through supported WordPress capabilities.
- Destructive deletion requires confirmation; prefer unpublish/archive.

## Definition of done

The panel is accepted only after mobile end-to-end tests prove that a manager can add, edit, publish, unpublish, update images, and manage categories; changes appear in the React catalogue without a code commit; unauthorized actions are rejected; and no commerce functionality or private data leaks into the public site.

This specification describes the target experience. It is not evidence that the panel or backend has already been installed or deployed.
