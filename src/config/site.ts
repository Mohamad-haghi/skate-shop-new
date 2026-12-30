/**
 * Site release switches.
 * The legacy commerce implementation remains in App.tsx as a reference only.
 * It must not be enabled until its pricing, inventory, customer-data, order,
 * payment, and security flows have been rebuilt and reviewed.
 */
export const siteConfig = {
  commerceEnabled: false,
  demoMode: true,
  showDemoNotice: true,
} as const;
