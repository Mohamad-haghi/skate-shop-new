export type CatalogueProduct = {
  name: string;
  nameEn: string;
  category: string;
};

/** Normalize common Arabic/Persian character and spacing variants for search. */
function normalizeSearchText(value: string): string {
  return value
    .toLocaleLowerCase("fa")
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/\u200c/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Filter catalogue entries by category and Persian/English product names. */
export function filterProducts<T extends CatalogueProduct>(
  products: T[],
  activeCategory: string,
  searchQuery: string,
): T[] {
  const query = normalizeSearchText(searchQuery);
  return products.filter((product) => {
    const matchesCategory = activeCategory === "all" || product.category === activeCategory;
    const matchesSearch = !query ||
      normalizeSearchText(product.name).includes(query) ||
      normalizeSearchText(product.nameEn).includes(query);
    return matchesCategory && matchesSearch;
  });
}
