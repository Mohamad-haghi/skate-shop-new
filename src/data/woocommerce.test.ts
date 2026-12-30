import { describe, expect, it, vi } from "vitest";
import { fetchWooProducts, mapWooProduct } from "./woocommerce";

describe("mapWooProduct", () => {
  it("maps product fields and known category slugs", () => {
    expect(mapWooProduct({
      id: 42,
      name: "دک اسکیت",
      slug: "graphic-deck",
      short_description: "<p>دک <strong>گرافیکی</strong> &amp; حرفه‌ای</p>",
      categories: [{ slug: "decks", name: "دک" }],
      images: [{ src: "https://cdn.example/deck.jpg", alt: "Deck" }],
    })).toEqual({
      id: "42",
      name: "دک اسکیت",
      nameEn: "GRAPHIC DECK",
      category: "decks",
      description: "دک گرافیکی & حرفه‌ای",
      image: "https://cdn.example/deck.jpg",
    });
  });

  it("uses safe fallbacks when optional media and descriptions are missing", () => {
    const result = mapWooProduct({ id: 7, name: "محصول" });
    expect(result.id).toBe("7");
    expect(result.image).toBe("/skate-shop-new/IMG_1085.jpeg");
    expect(result.description).toBe("");
  });

  it("does not preserve HTML markup in descriptions", () => {
    const result = mapWooProduct({
      id: 8,
      name: "کفش",
      description: '<script>alert("x")</script><p>متن امن</p>',
      categories: [{ slug: "shoes" }],
    });
    expect(result.description).toBe("متن امن");
    expect(result.description).not.toContain("<script>");
  });
});

describe("fetchWooProducts", () => {
  it("requires HTTPS", async () => {
    await expect(fetchWooProducts("http://example.com")).rejects.toThrow("HTTPS");
  });

  it("requests only the public Store API and maps its response", async () => {
    const fetcher = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [{ id: 3, name: "چرخ", categories: [{ slug: "wheels" }] }],
    });

    const products = await fetchWooProducts("https://shop.example/", fetcher);

    expect(fetcher).toHaveBeenCalledWith(
      "https://shop.example/wp-json/wc/store/v1/products?per_page=100",
      { method: "GET", headers: { Accept: "application/json" } },
    );
    expect(products[0]).toMatchObject({ id: "3", name: "چرخ", category: "wheels" });
  });

  it("reports HTTP and malformed-response errors", async () => {
    const failed = vi.fn().mockResolvedValue({ ok: false, status: 503 });
    await expect(fetchWooProducts("https://shop.example", failed)).rejects.toThrow("(503)");

    const malformed = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ products: [] }) });
    await expect(fetchWooProducts("https://shop.example", malformed)).rejects.toThrow("unexpected");
  });
});
