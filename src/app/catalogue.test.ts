import { describe, expect, it } from "vitest";
import { filterProducts } from "./catalogue";

const products = [
  { id: "a", name: "دک اسکیت", nameEn: "SKATE DECK", category: "decks" },
  { id: "b", name: "کفش اسکیت", nameEn: "SKATE SHOES", category: "shoes" },
  { id: "c", name: "چرخ", nameEn: "WHEELS", category: "wheels" },
];

describe("filterProducts", () => {
  it("returns every item for the all category and an empty query", () => {
    expect(filterProducts(products, "all", "")).toEqual(products);
  });

  it("filters by category", () => {
    expect(filterProducts(products, "shoes", "").map((item) => item.id)).toEqual(["b"]);
  });

  it("searches Persian product names", () => {
    expect(filterProducts(products, "all", "  کفش  ").map((item) => item.id)).toEqual(["b"]);
  });

  it("searches English product names without case sensitivity", () => {
    expect(filterProducts(products, "all", "wHeElS").map((item) => item.id)).toEqual(["c"]);
  });

  it("normalizes Arabic yeh and kaf variants in Persian searches", () => {
    expect(filterProducts(products, "all", "كفش اسکيت").map((item) => item.id)).toEqual(["b"]);
  });

  it("treats zero-width non-joiners and spaces consistently", () => {
    const entries = [{ id: "d", name: "لوازم‌جانبی", nameEn: "ACCESSORIES", category: "accessories" }];
    expect(filterProducts(entries, "all", "لوازم جانبی").map((item) => item.id)).toEqual(["d"]);
  });

  it("combines category and search filters", () => {
    expect(filterProducts(products, "decks", "shoes")).toEqual([]);
  });
});
