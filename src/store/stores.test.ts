import { describe, expect, it } from "vitest";
import { COMPARE_LIMIT, useCompareStore } from "./compareStore";
import { RECENTLY_VIEWED_LIMIT, useRecentlyViewedStore } from "./recentlyViewedStore";

describe("compare store", () => {
  it("caps selection and toggles", () => {
    useCompareStore.getState().clear();
    for (let i = 0; i < COMPARE_LIMIT; i++) {
      expect(useCompareStore.getState().toggle(`p${i}`)).toBe(true);
    }
    expect(useCompareStore.getState().toggle("extra")).toBe(false);
    useCompareStore.getState().toggle("p0");
    expect(useCompareStore.getState().has("p0")).toBe(false);
  });
});

describe("recently viewed store", () => {
  it("dedupes, orders latest first and caps length", () => {
    useRecentlyViewedStore.getState().clear();
    const rec = useRecentlyViewedStore.getState().record;
    for (let i = 0; i < RECENTLY_VIEWED_LIMIT + 3; i++) {
      rec({ productId: `p${i}`, slug: `p${i}`, name: "x", image: "", price: 1 });
    }
    rec({ productId: "p5", slug: "p5", name: "x", image: "", price: 1 });
    const items = useRecentlyViewedStore.getState().items;
    expect(items).toHaveLength(RECENTLY_VIEWED_LIMIT);
    expect(items[0].productId).toBe("p5");
    expect(new Set(items.map((i) => i.productId)).size).toBe(RECENTLY_VIEWED_LIMIT);
  });
});
