/**
 * Release switches for the active website.
 * Legacy commerce is isolated in src/legacy/LegacyStoreApp.tsx.
 * Do not enable it until pricing, inventory, customer-data, order, payment,
 * and security flows have been rebuilt and reviewed.
 */
export const siteConfig = {
  commerceEnabled: false,
  showDemoNotice: true,
} as const;
