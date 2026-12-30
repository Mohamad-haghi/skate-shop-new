export type CatalogueProduct = {
  name: string;
  nameEn: string;
  category: string;
};

/** Filter catalogue entries by category and Persian/English product names. */
export function filterProducts<T extends CatalogueProduct>(
  products: T[],
  activeCategory: string,
  searchQuery: string,
): T[] {
  const query = searchQuery.trim().toLocaleLowerCase("fa");
  return products.filter((product) => {
    const matchesCategory = activeCategory === "all" || product.category === activeCategory;
    const matchesSearch = !query ||
      product.name.toLocaleLowerCase("fa").includes(query) ||
      product.nameEn.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });
}
