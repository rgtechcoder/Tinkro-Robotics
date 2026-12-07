import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/firebase", () => ({ db: {} }));

import type { AdminProduct } from "@/types/admin";
import {
  DEFAULT_IMPORT_OPTIONS,
  buildImportPayload,
  validateBulkImportRows,
} from "./bulkProductImport";

const existingProduct: AdminProduct & { id: string } = {
  id: "product-1",
  name: "Robot Car Kit",
  sku: "TKR-001",
  description: "Existing description",
  price: 100,
  originalPrice: 120,
  image: "https://example.com/existing-main.jpg",
  images: ["https://example.com/existing-main.jpg"],
  category: "Robotics",
  categoryId: "category-1",
  categoryIds: ["category-1"],
  rating: 5,
  reviews: 0,
  inStock: true,
  stock: 5,
  discount: 0,
  tags: [],
  isActive: true,
  createdAt: "2026-01-01",
};

const categories = [{ id: "category-1", name: "Robotics", slug: "robotics" }];

function validate(
  rows: Array<Record<string, unknown>>,
  options = DEFAULT_IMPORT_OPTIONS,
  existingProducts: Array<AdminProduct & { id: string }> = [],
) {
  return validateBulkImportRows({
    rows,
    mapping: {
      sku: "sku",
      name: "name",
      category: "category",
      images: "images",
    },
    options,
    existingProducts,
    categories,
  });
}

describe("bulk product import safety", () => {
  it("skips an existing SKU by default and reports why", () => {
    const result = validate(
      [{ sku: "tkr-001", name: "Robot Car Kit", category: "Robotics" }],
      DEFAULT_IMPORT_OPTIONS,
      [existingProduct],
    );

    expect(result.rows[0].action).toBe("skip");
    expect(result.rows[0].issues).toContainEqual(
      expect.objectContaining({
        type: "warning",
        message: expect.stringContaining(
          "existing product will remain unchanged",
        ),
      }),
    );
    expect(result.summary.rowsToUpdate).toBe(0);
  });

  it("prioritizes skipping when conflicting update options are supplied", () => {
    const options = {
      ...DEFAULT_IMPORT_OPTIONS,
      replaceExistingProducts: true,
      updateExistingProducts: true,
    };
    const result = validate(
      [{ sku: "TKR-001", name: "Robot Car Kit", category: "Robotics" }],
      options,
      [existingProduct],
    );

    expect(result.rows[0].action).toBe("skip");
    expect(result.rows[0].issues[0].message).toContain(
      "existing product will remain unchanged",
    );
  });

  it("preserves an existing product SKU and images during a regular update", () => {
    const options = {
      ...DEFAULT_IMPORT_OPTIONS,
      skipExistingProducts: false,
      updateExistingProducts: true,
      generateMissingSeo: false,
    };
    const result = validate(
      [
        {
          sku: "tkr-001",
          name: "Robot Car Kit",
          category: "Robotics",
          images: "https://example.com/new-image.jpg",
        },
      ],
      options,
      [existingProduct],
    );
    const payload = buildImportPayload({
      row: result.rows[0],
      options,
      existingProduct,
    });

    expect(result.rows[0].action).toBe("update");
    expect(payload.sku).toBe("TKR-001");
    expect(payload.image).toBe(existingProduct.image);
    expect(payload.images).toEqual(existingProduct.images);
  });

  it("only replaces existing images when replacement is explicitly enabled", () => {
    const options = {
      ...DEFAULT_IMPORT_OPTIONS,
      skipExistingProducts: false,
      updateExistingProducts: true,
      replaceExistingProducts: true,
      generateMissingSeo: false,
    };
    const result = validate(
      [
        {
          sku: "TKR-001",
          name: "Robot Car Kit",
          category: "Robotics",
          images: "https://example.com/new-image.jpg",
        },
      ],
      options,
      [existingProduct],
    );
    const payload = buildImportPayload({
      row: result.rows[0],
      options,
      existingProduct,
    });

    expect(payload.sku).toBe("TKR-001");
    expect(payload.image).toBe("https://example.com/new-image.jpg");
    expect(payload.images).toEqual(["https://example.com/new-image.jpg"]);
  });

  it("warns once when an image URL is reused across imported products", () => {
    const result = validate([
      {
        sku: "TKR-002",
        name: "Sensor Kit",
        category: "Robotics",
        images: "https://example.com/logo.png",
      },
      {
        sku: "TKR-003",
        name: "Motor Kit",
        category: "Robotics",
        images: "https://example.com/logo.png",
      },
    ]);

    const imageWarnings = result.rows.flatMap((row) =>
      row.issues.filter((issue) => issue.message.includes("image URL is used")),
    );
    expect(imageWarnings).toHaveLength(1);
    expect(imageWarnings[0].message).toContain("used by 2 products");
  });
});
