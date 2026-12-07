import { describe, expect, it } from "vitest";
import { getBannerLink } from "./bannerLink";
import { parseProductRouteParam } from "./slug";

describe("slider banner links", () => {
  it("opens the selected product by its stable Firestore ID", () => {
    const link = getBannerLink({ productId: "kit123", ctaLink: "/products" });
    expect(link).toBe("/product/kit123--");
    expect(parseProductRouteParam(link!.slice("/product/".length))).toEqual({
      id: "kit123",
      slug: undefined,
      hasIdPrefix: true,
    });
  });

  it("retains existing CTA links for slides without a selected product", () => {
    expect(getBannerLink({ productId: "", ctaLink: " /products " })).toBe(
      "/products",
    );
    expect(getBannerLink({})).toBeUndefined();
  });
});
