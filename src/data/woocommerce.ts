/**
 * Public, read-only WooCommerce Store API adapter.
 *
 * This module must only call public catalog endpoints. Never add admin
 * credentials, REST consumer secrets, application passwords, or write calls.
 */
export type ShowcaseProduct = {
  id: string;
  name: string;
  nameEn: string;
  category: string;
  description: string;
  image: string;
};

type StoreApiImage = {
  src?: string;
  thumbnail?: string;
  alt?: string;
};

type StoreApiCategory = {
  slug?: string;
  name?: string;
};

export type StoreApiProduct = {
  id: number;
  name: string;
  slug?: string;
  description?: string;
  short_description?: string;
  images?: StoreApiImage[];
  categories?: StoreApiCategory[];
  is_purchasable?: boolean;
};

const CATEGORY_BY_SLUG: Record<string, string> = {
  decks: "decks",
  deck: "decks",
  complete: "decks",
  shoes: "shoes",
  footwear: "shoes",
  wheels: "wheels",
  wheel: "wheels",
  protection: "protection",
  "protective-gear": "protection",
  apparel: "apparel",
  clothing: "apparel",
  accessories: "accessories",
  accessory: "accessories",
};

const FALLBACK_IMAGE = "/skate-shop-new/IMG_1085.jpeg";

function plainText(value: string): string {
  return value
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function mapCategory(categories: StoreApiCategory[] = []): string {
  for (const category of categories) {
    const slug = category.slug?.toLocaleLowerCase("en");
    if (slug && CATEGORY_BY_SLUG[slug]) return CATEGORY_BY_SLUG[slug];
  }
  return "accessories";
}

/** Convert a public WooCommerce Store API product into the existing card model. */
export function mapWooProduct(product: StoreApiProduct): ShowcaseProduct {
  const image = product.images?.find((item) => item.src)?.src
    ?? product.images?.find((item) => item.thumbnail)?.thumbnail
    ?? FALLBACK_IMAGE;
  const description = plainText(product.short_description || product.description || "");

  return {
    id: String(product.id),
    name: plainText(product.name),
    nameEn: (product.slug || product.name).replace(/[-_]+/g, " ").toLocaleUpperCase("en"),
    category: mapCategory(product.categories),
    description,
    image,
  };
}

/**
 * Fetch published products from WooCommerce's public Store API.
 * Pass the site origin, e.g. https://shop.example, not a privileged REST URL.
 */
export async function fetchWooProducts(
  siteUrl: string,
  fetcher: typeof fetch = fetch,
): Promise<ShowcaseProduct[]> {
  const origin = siteUrl.trim().replace(/\/+$/, "");
  if (!/^https:\/\//i.test(origin)) {
    throw new Error("WooCommerce catalog URL must use HTTPS.");
  }

  const endpoint = `${origin}/wp-json/wc/store/v1/products?per_page=100`;
  const response = await fetcher(endpoint, {
    method: "GET",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`WooCommerce catalog request failed (${response.status}).`);
  }

  const payload: unknown = await response.json();
  if (!Array.isArray(payload)) {
    throw new Error("WooCommerce returned an unexpected catalog response.");
  }

  return (payload as StoreApiProduct[]).map(mapWooProduct);
}
