import { lazy, Suspense } from "react";
import ShowcaseApp from "./ShowcaseApp";
import { siteConfig } from "../config/site";

const LegacyStoreApp = lazy(() => import("../legacy/LegacyStoreApp"));

/**
 * The active release is a product showcase.
 * The legacy commerce experience stays isolated for future review and rebuild.
 */
export default function App() {
  if (!siteConfig.commerceEnabled) return <ShowcaseApp />;

  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0A0A0A]" />}>
      <LegacyStoreApp />
    </Suspense>
  );
}
