import { describe, expect, it } from "vitest";
import { planProductImages } from "./bulkProductImages";

const products = [
  { id: "1", name: "Robot", sku: "TKR-001" },
  { id: "2", name: "Sensor", sku: "SENSOR" },
];

function image(name: string, type = "image/jpeg", size = 1): File {
  return new File([new Uint8Array(size)], name, { type });
}

describe("bulk product image matching", () => {
  it("matches case-insensitively and orders each product's images numerically", () => {
    const plan = planProductImages(
      [
        image("tkr-001_10.jpg"),
        image("TKR-001_2.jpg"),
        image("TKR-001_1.jpg"),
        image("SENSOR.jpg"),
      ],
      products,
    );
    expect(plan.errors).toEqual([]);
    expect(plan.groups[0].product.id).toBe("1");
    expect(plan.groups[0].files.map((file) => file.name)).toEqual([
      "TKR-001_1.jpg",
      "TKR-001_2.jpg",
      "tkr-001_10.jpg",
    ]);
    expect(plan.groups[1].product.id).toBe("2");
  });

  it("blocks duplicate SKUs, even when case or whitespace differs", () => {
    const plan = planProductImages(
      [image("TKR-001_1.jpg")],
      [...products, { id: "3", name: "Other", sku: " tkr-001 " }],
    );
    expect(plan.groups).toHaveLength(0);
    expect(plan.errors[0]).toContain("duplicate SKU");
  });

  it("blocks ambiguous SKU suffixes instead of guessing", () => {
    const plan = planProductImages(
      [image("TKR-001_1.jpg")],
      [...products, { id: "3", name: "Other", sku: "TKR-001_1" }],
    );
    expect(plan.groups).toHaveLength(0);
    expect(plan.errors[0]).toContain("ambiguous SKU");
  });

  it("reports unmatched, invalid, duplicate, and excessive images", () => {
    const plan = planProductImages(
      [
        image("missing_1.jpg"),
        image("bad.txt", "text/plain"),
        image("TKR-001_1.jpg"),
        image("tkr-001_1.JPG"),
        image("TKR-001_01.png", "image/png"),
        ...[2, 3, 4, 5, 6].map((n) => image(`TKR-001_${n}.jpg`)),
        image("SENSOR.jpg", "image/jpeg", 5 * 1024 * 1024 + 1),
      ],
      products,
    );
    expect(plan.errors.join("\n")).toContain("no product found");
    expect(plan.errors.join("\n")).toContain("Unsupported file MIME");
    expect(plan.errors.join("\n")).toContain("duplicate filename");
    expect(plan.errors.join("\n")).toContain("duplicate image position");
    expect(plan.errors.join("\n")).toContain("maximum is 5");
    expect(plan.errors.join("\n")).toContain("too large");
  });

  it("does not mistake an unnumbered SKU ending in digits for another SKU", () => {
    const plan = planProductImages([image("TKR-001.jpg")], products);
    expect(plan.errors).toEqual([]);
    expect(plan.groups[0].product.id).toBe("1");
  });

  it("uses the unnumbered SKU image before numbered images", () => {
    const plan = planProductImages(
      [image("TKR-001_1.jpg"), image("TKR-001.jpg")],
      products,
    );
    expect(plan.errors).toEqual([]);
    expect(plan.groups[0].files.map((file) => file.name)).toEqual([
      "TKR-001.jpg",
      "TKR-001_1.jpg",
    ]);
  });
});
