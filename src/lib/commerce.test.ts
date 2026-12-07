import { describe, expect, it } from "vitest";
import {
  buildWhatsAppUrl,
  getCodAdvanceAmount,
  getMinimumOrderQuantity,
  normalizeOrderQuantity,
  emiPerMonth,
  normalizeContact,
  productWhatsAppMessage,
} from "./commerce";
import { diffWishlists, mergeWishlists } from "./wishlistSync";

describe("commerce helpers", () => {
  it("normalizes minimum order quantities to a positive whole number", () => {
    expect(getMinimumOrderQuantity(5)).toBe(5);
    expect(getMinimumOrderQuantity(2.2)).toBe(3);
    expect(getMinimumOrderQuantity(0)).toBe(1);
    expect(normalizeOrderQuantity(1, 5)).toBe(5);
    expect(normalizeOrderQuantity(7, 5)).toBe(7);
  });

  it("requires half of a COD order with a ₹100 minimum, capped by order total", () => {
    expect(getCodAdvanceAmount(1000)).toBe(500);
    expect(getCodAdvanceAmount(150)).toBe(100);
    expect(getCodAdvanceAmount(50)).toBe(50);
    expect(getCodAdvanceAmount(0)).toBe(0);
  });

  it("computes EMI only for eligible prices", () => {
    expect(emiPerMonth(2999)).toBeNull();
    expect(emiPerMonth(6000)).toBe(1000);
    expect(emiPerMonth(3001)).toBe(501);
  });

  it("builds an encoded WhatsApp url", () => {
    const url = buildWhatsAppUrl(productWhatsAppMessage("Arduino Kit", "https://tinkro.in/p"));
    expect(url.startsWith("https://wa.me/919644525429?text=")).toBe(true);
    expect(decodeURIComponent(url)).toContain("Arduino Kit");
  });

  it("validates contact details", () => {
    expect(normalizeContact(" A@B.com ")).toBe("a@b.com");
    expect(normalizeContact("+91 98765-43210")).toBe("9876543210");
    expect(normalizeContact("12345")).toBeNull();
    expect(normalizeContact("not-an-email")).toBeNull();
  });
});

describe("wishlist sync", () => {
  const a = { productId: "a", name: "A", image: "", price: 1 };
  const b = { productId: "b", name: "B", image: "", price: 2 };
  it("merges without duplicates", () => {
    expect(mergeWishlists([a], [a, b]).map((i) => i.productId).sort()).toEqual(["a", "b"]);
  });
  it("diffs additions and removals", () => {
    expect(diffWishlists([a], [b])).toEqual({ added: [b], removed: ["a"] });
  });
});
