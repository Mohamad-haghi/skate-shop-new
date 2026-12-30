import ShowcaseApp from "./ShowcaseApp";
import LegacyStoreApp from "../legacy/LegacyStoreApp";
import { siteConfig } from "../config/site";

/**
 * The active release is a product showcase.
 * The legacy commerce experience stays isolated for future review and rebuild.
 */
export default function App() {
  return siteConfig.commerceEnabled ? <LegacyStoreApp /> : <ShowcaseApp />;
}
