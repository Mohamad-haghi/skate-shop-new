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
      imageAlt: "Deck",
      seoTitle: "دک اسکیت",
      seoDescription: "دک گرافیکی & حرفه‌ای",
      galleryImageAlts: [],
    });
  });

  it("maps product-specific public SEO and image alt metadata from the Store API extension", () => {
    const result = mapWooProduct({
      id: 43,
      name: "دک حرفه‌ای",
      images: [{ src: "https://cdn.example/deck.jpg", alt: "متن عمومی تصویر" }],
      extensions: {
        "skate-shop-catalog-manager": {
          image_alt: "دک اسکیت مشکی از نمای بالا",
          seo_title: "خرید دک اسکیت حرفه‌ای",
          seo_description: "مشخصات و راهنمای انتخاب دک اسکیت",
          gallery_image_alts: [
            { id: 501, alt: "نمای نزدیک سطح دک" },
            { id: 502, alt: "<strong>نمای زیر دک</strong>" },
          ],
        },
      },
    });

    expect(result.imageAlt).toBe("دک اسکیت مشکی از نمای بالا");
    expect(result.seoTitle).toBe("خرید دک اسکیت حرفه‌ای");
    expect(result.seoDescription).toBe("مشخصات و راهنمای انتخاب دک اسکیت");
    expect(result.galleryImageAlts).toEqual([
      { id: 501, alt: "نمای نزدیک سطح دک" },
      { id: 502, alt: "نمای زیر دک" },
    ]);
  });

  it("rejects malformed nested Store API product data with controlled errors", () => {
    expect(() => mapWooProduct({
      id: 11,
      name: "محصول",
      images: [null],
    } as never)).toThrow("malformed product images");

    expect(() => mapWooProduct({
      id: 12,
      name: "محصول",
      categories: [{ slug: 42 }],
    } as never)).toThrow("malformed product categories");

    expect(() => mapWooProduct({
      id: 13,
      name: "محصول",
      extensions: {
        "skate-shop-catalog-manager": {
          gallery_image_alts: [null],
        },
      },
    } as never)).toThrow("malformed gallery image alt metadata");

    expect(() => mapWooProduct(null as never)).toThrow("malformed product");
  });

  it("uses safe fallbacks when optional media and descriptions are missing", () => {
    const result = mapWooProduct({ id: 7, name: "محصول" });
    expect(result.id).toBe("7");
    expect(result.image).toBe("/skate-shop-new/IMG_1085.jpeg");
    expect(result.description).toBe("");
    expect(result.category).toBe("uncategorized");
    expect(result.imageAlt).toBe("");
    expect(result.seoTitle).toBe("محصول");
    expect(result.seoDescription).toBe("");
    expect(result.galleryImageAlts).toEqual([]);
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

  it("rejects insecure or malformed external product image URLs", () => {
    expect(mapWooProduct({
      id: 9,
      name: "محصول",
      images: [{ src: "http://images.example/product.jpg" }],
    }).image).toBe("/skate-shop-new/IMG_1085.jpeg");
    expect(mapWooProduct({
      id: 10,
      name: "محصول",
      images: [{ src: "javascript:alert(1)" }],
    }).image).toBe("/skate-shop-new/IMG_1085.jpeg");
  });
});

describe("fetchWooProducts", () => {
  it("requires HTTPS", async () => {
    await expect(fetchWooProducts("http://example.com")).rejects.toThrow("HTTPS");
  });

  it("requests only the public Store API and maps its response", async () => {
    const fetcher = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ "X-WP-TotalPages": "1" }),
      json: async () => [{ id: 3, name: "چرخ", categories: [{ slug: "wheels" }] }],
    });

    const products = await fetchWooProducts("https://shop.example/", fetcher);

    expect(fetcher).toHaveBeenCalledWith(
      "https://shop.example/wp-json/wc/store/v1/products?page=1&per_page=100",
      { method: "GET", headers: { Accept: "application/json" } },
    );
    expect(products[0]).toMatchObject({ id: "3", name: "چرخ", category: "wheels" });
  });

  it("loads every page when the catalogue contains more than 100 products", async () => {
    const fetcher = vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        headers: new Headers({ "X-WP-TotalPages": "2" }),
        json: async () => Array.from({ length: 100 }, (_, index) => ({ id: index + 1, name: `محصول ${index + 1}` })),
      })
      .mockResolvedValueOnce({
        ok: true,
        headers: new Headers({ "X-WP-TotalPages": "2" }),
        json: async () => [{ id: 101, name: "محصول ۱۰۱" }],
      });

    const products = await fetchWooProducts("https://shop.example", fetcher);
    expect(products).toHaveLength(101);
    expect(fetcher).toHaveBeenNthCalledWith(
      2,
      "https://shop.example/wp-json/wc/store/v1/products?page=2&per_page=100",
      { method: "GET", headers: { Accept: "application/json" } },
    );
  });

  it("reports HTTP and malformed-response errors", async () => {
    const failed = vi.fn().mockResolvedValue({ ok: false, status: 503 });
    await expect(fetchWooProducts("https://shop.example", failed)).rejects.toThrow("(503)");

    const malformed = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ "X-WP-TotalPages": "1" }),
      json: async () => ({ products: [] }),
    });
    await expect(fetchWooProducts("https://shop.example", malformed)).rejects.toThrow("unexpected");
  });
});
