# Skate Shop — WordPress Hosting Assessment

Assessment date: 2026-12-31

## Requirements

A suitable WordPress + WooCommerce catalog backend needs:
- PHP-compatible WordPress hosting and a persistent database.
- Persistent media uploads (product images must survive restarts and deployments).
- HTTPS and a supported WordPress/WooCommerce update path.
- A stable dashboard suitable for mobile use.
- No dependency on another project's hosting, database, storage, or credentials.

## Findings

### WordPress.com Free

Not suitable for this architecture:
- The free plan includes 1 GB media storage.
- Plugin installation is not available on the free plan; WordPress.com says plugin installation is available on paid plans.
- WooCommerce requires plugin installation.

Official references:
- https://wordpress.com/support/plan-features/
- https://wordpress.com/support/plugins/install-a-plugin/
- https://wordpress.com/support/introduction-to-woocommerce/

### Render Free

Not suitable for a persistent WordPress backend:
- Free web services spin down after 15 minutes without inbound traffic.
- The free service filesystem is ephemeral; uploaded media and local files are lost on restarts, redeploys, or spin-down.
- Render says free web services are not for production applications.
- Render's free Postgres database expires 30 days after creation.
- Persistent disks are available only on paid services.

Official references:
- https://render.com/docs/free
- https://render.com/docs/disks

## Decision

Do not deploy the Skate Shop WordPress backend on WordPress.com Free or Render Free for a real catalog that needs persistent product images and reliable administration.

Do not create a new paid service or purchase hosting/domain without explicit owner approval. Do not repurpose the Aveltra WordPress sites or their hosting/database/storage for Skate Shop.

Next step: compare dedicated WordPress-compatible hosting options only when the owner is ready to approve a hosting choice and any associated cost. Until then, continue safe repository-side preparation and keep the existing public frontend in showcase mode.
