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
  imageAlt: string;
  seoTitle: string;
  seoDescription: string;
  galleryImageAlts: Array<{ id: number; alt: string }>;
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
  extensions?: {
    "skate-shop-catalog-manager"?: {
      image_alt?: string;
      seo_title?: string;
      seo_description?: string;
      gallery_image_alts?: Array<{ id: number; alt: string }>;
    };
  };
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
const PAGE_SIZE = 100;
const MAX_PAGES = 100;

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
  // Unknown categories must not be silently mislabelled as accessories.
  return "uncategorized";
}

function safeImageUrl(images: StoreApiImage[] = []): string {
  const candidate = images.find((item) => item.src)?.src
    ?? images.find((item) => item.thumbnail)?.thumbnail;
  if (!candidate) return FALLBACK_IMAGE;

  try {
    return new URL(candidate).protocol === "https:" ? candidate : FALLBACK_IMAGE;
  } catch {
    return FALLBACK_IMAGE;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Validate untrusted Store API JSON before mapping it. TypeScript types do not
 * validate network responses at runtime, so reject malformed nested structures
 * with a controlled error instead of allowing property access to throw later.
 */
function assertStoreApiProduct(value: unknown): asserts value is StoreApiProduct {
  if (!isRecord(value) || !Number.isSafeInteger(value.id) || typeof value.name !== "string") {
    throw new Error("WooCommerce returned a malformed product.");
  }

  for (const key of ["slug", "description", "short_description"] as const) {
    if (value[key] !== undefined && value[key] !== null && typeof value[key] !== "string") {
      throw new Error(`WooCommerce returned an invalid product field: ${key}.`);
    }
  }

  if (value.images !== undefined && value.images !== null) {
    if (!Array.isArray(value.images) || !value.images.every((item) =>
      isRecord(item) && ["src", "thumbnail", "alt"].every((key) =>
        item[key] === undefined || item[key] === null || typeof item[key] === "string"),
    )) {
      throw new Error("WooCommerce returned malformed product images.");
    }
  }

  if (value.categories !== undefined && value.categories !== null) {
    if (!Array.isArray(value.categories) || !value.categories.every((item) =>
      isRecord(item) && ["slug", "name"].every((key) =>
        item[key] === undefined || item[key] === null || typeof item[key] === "string"),
    )) {
      throw new Error("WooCommerce returned malformed product categories.");
    }
  }

  if (value.extensions !== undefined && value.extensions !== null) {
    if (!isRecord(value.extensions)) {
      throw new Error("WooCommerce returned malformed product extensions.");
    }
    const extension = value.extensions["skate-shop-catalog-manager"];
    if (extension !== undefined && extension !== null) {
      if (!isRecord(extension)) {
        throw new Error("WooCommerce returned malformed catalog metadata.");
      }
      for (const key of ["image_alt", "seo_title", "seo_description"] as const) {
        if (extension[key] !== undefined && extension[key] !== null && typeof extension[key] !== "string") {
          throw new Error(`WooCommerce returned invalid catalog metadata: ${key}.`);
        }
      }
      if (extension.gallery_image_alts !== undefined && extension.gallery_image_alts !== null) {
        if (!Array.isArray(extension.gallery_image_alts) || !extension.gallery_image_alts.every((item) =>
          isRecord(item) && Number.isSafeInteger(item.id) && typeof item.alt === "string",
        )) {
          throw new Error("WooCommerce returned malformed gallery image alt metadata.");
        }
      }
    }
  }
}

/** Convert a public WooCommerce Store API product into the existing card model. */
export function mapWooProduct(product: StoreApiProduct): ShowcaseProduct {
  assertStoreApiProduct(product);
  const description = plainText(product.short_description || product.description || "");

  return {
    id: String(product.id),
    name: plainText(product.name),
    nameEn: (product.slug || product.name).replace(/[-_]+/g, " ").toLocaleUpperCase("en"),
    category: mapCategory(product.categories || []),
    description,
    image: safeImageUrl(product.images || []),
    imageAlt: plainText(
      product.extensions?.["skate-shop-catalog-manager"]?.image_alt
        || product.images?.find((item) => item.src)?.alt
        || "",
    ),
    seoTitle: plainText(
      product.extensions?.["skate-shop-catalog-manager"]?.seo_title || product.name,
    ),
    seoDescription: plainText(
      product.extensions?.["skate-shop-catalog-manager"]?.seo_description || description,
    ),
    galleryImageAlts: (product.extensions?.["skate-shop-catalog-manager"]?.gallery_image_alts || [])
      .filter((item) => Number.isInteger(item.id) && item.id > 0)
      .map((item) => ({ id: item.id, alt: plainText(item.alt || "") })),
  };
}

/**
 * Fetch all published products from WooCommerce's public Store API.
 * Pass the site origin, e.g. https://shop.example, not a privileged REST URL.
 * The Store API caps page size at 100; page through larger catalogues.
 */
export async function fetchWooProducts(
  siteUrl: string,
  fetcher: typeof fetch = fetch,
): Promise<ShowcaseProduct[]> {
  const origin = siteUrl.trim().replace(/\/+$/, "");
  if (!/^https:\/\//i.test(origin)) {
    throw new Error("WooCommerce catalog URL must use HTTPS.");
  }

  const products: ShowcaseProduct[] = [];
  let totalPages: number | undefined;

  for (let page = 1; page <= (totalPages ?? MAX_PAGES); page += 1) {
    const endpoint = `${origin}/wp-json/wc/store/v1/products?page=${page}&per_page=${PAGE_SIZE}`;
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

    const batch = payload as StoreApiProduct[];
    products.push(...batch.map(mapWooProduct));

    const headerPages = response.headers?.get("X-WP-TotalPages");
    if (headerPages && /^\d+$/.test(headerPages)) {
      totalPages = Number(headerPages);
      if (totalPages > MAX_PAGES) {
        throw new Error(`WooCommerce catalog exceeds the safe limit of ${MAX_PAGES * PAGE_SIZE} products.`);
      }
    } else if (batch.length < PAGE_SIZE) {
      break;
    }

    if (totalPages !== undefined && page >= totalPages) break;
    if (page === MAX_PAGES && totalPages === undefined && batch.length === PAGE_SIZE) {
      throw new Error("WooCommerce catalog pagination limit reached; configure pagination headers or reduce the catalogue size.");
    }
  }

  return products;
}
