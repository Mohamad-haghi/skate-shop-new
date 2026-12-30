# SKATE SHOP

A Persian (RTL) product showcase for skateboarding equipment, built with React, Vite, TypeScript, and Tailwind CSS.

## Current release mode

- Public-facing showcase only.
- Product prices, stock, cart, checkout, payment, and customer accounts are not active.
- All current product names, descriptions, and images are sample content.
- Contact details are intentionally withheld until verified.
- Search, category filters, product details, gallery, and responsive layout are active.
- Search engine indexing is disabled while the site contains sample content.

## Future commerce direction

The previous commerce implementation is retained in `src/legacy/LegacyStoreApp.tsx` and lazy-loaded only when `siteConfig.commerceEnabled` is enabled. It is not production-ready. Do not enable it by changing the flag alone. Before any online-store release, replace/review its local-only order handling and implement a secure backend, validated pricing and stock, order persistence, customer-data protection, and a verified payment provider.

## Development

```bash
npm install
npm run dev
npm run build
npm run preview
```

See [docs/PROJECT_STATUS.md](docs/PROJECT_STATUS.md) for decisions, scope, and the release checklist.
