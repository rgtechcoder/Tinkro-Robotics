import { describe, expect, it } from "vitest";
import { matchesBannerProductSearch } from "./bannerProductSearch";

const product = {
  name: "Automatic Toll Gate System Kit - Arduino Based DIY Project",
  category: "DIY Project Kits",
  sku: "TKR-123",
};

describe("banner product search", () => {
  it("finds partial words in any order even when separated in the name", () => {
    expect(matchesBannerProductSearch(product, "gate auto kit")).toBe(true);
    expect(matchesBannerProductSearch(product, "toll arduino")).toBe(true);
    expect(matchesBannerProductSearch(product, "  TOLL   Gate ")).toBe(true);
  });

  it("searches category and SKU and requires every word", () => {
    expect(matchesBannerProductSearch(product, "toll tkr-123")).toBe(true);
    expect(matchesBannerProductSearch(product, "project toll")).toBe(true);
    expect(matchesBannerProductSearch(product, "toll dustbin")).toBe(false);
    expect(matchesBannerProductSearch(product, "")).toBe(true);
  });
});
