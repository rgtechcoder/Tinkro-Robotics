import type { AdminCategory, AdminProduct } from "@/types/admin";
import { describe, expect, it, vi } from "vitest";
import * as XLSX from "xlsx";
import { exportToExcel } from "./exportService";
import {
  PRODUCT_EXPORT_COLUMNS,
  buildProductExportRows,
} from "./productExport";

vi.mock("xlsx", async (importOriginal) => {
  const actual = await importOriginal<typeof import("xlsx")>();
  return { ...actual, writeFile: vi.fn() };
});

const products: AdminProduct[] = [
  {
    id: "kit-1",
    name: "DIY Kit",
    sku: "001",
    description: "",
    price: 540,
    originalPrice: 950,
    image: "",
    images: [],
    category: "Kits",
    categoryId: "kits",
    categoryIds: ["kits", "robots", "kits"],
    rating: 0,
    reviews: 0,
    inStock: true,
    stock: 3,
    discount: 0,
    tags: [],
    isActive: true,
    createdAt: "",
  },
  {
    id: "item-2",
    name: "Sensor",
    sku: "002",
    description: "",
    price: 100,
    originalPrice: 100,
    image: "",
    images: [],
    category: "Sensors",
    categoryId: "",
    categoryIds: [],
    rating: 0,
    reviews: 0,
    inStock: false,
    stock: 0,
    discount: 0,
    tags: [],
    isActive: false,
    createdAt: "",
  },
];

const categories: AdminCategory[] = [
  {
    id: "kits",
    name: "DIY Kits",
    description: "",
    slug: "kits",
    imageUrl: "",
    color: "",
    productCount: 1,
    isActive: true,
    createdAt: "",
  },
  {
    id: "robots",
    name: "Robotics",
    description: "",
    slug: "robots",
    imageUrl: "",
    color: "",
    productCount: 1,
    isActive: true,
    createdAt: "",
  },
];

describe("product Excel export", () => {
  it("writes the selected products and their inventory details to an Excel workbook", () => {
    const rows = buildProductExportRows(products.slice(0, 1), categories);
    exportToExcel(rows, PRODUCT_EXPORT_COLUMNS, "selected-products");

    expect(XLSX.writeFile).toHaveBeenCalledOnce();
    const [workbook, filename] = vi.mocked(XLSX.writeFile).mock.calls[0];
    expect(filename).toBe("selected-products.xlsx");
    expect(XLSX.utils.sheet_to_json(workbook.Sheets.Sheet1)).toEqual([
      {
        "Product ID": "kit-1",
        "Product Name": "DIY Kit",
        SKU: "001",
        Categories: "DIY Kits, Robotics",
        "Price (INR)": 540,
        "Original Price (INR)": 950,
        Stock: 3,
        Status: "Active",
        "Product URL": "https://tinkro.in/product/kit-1--diy-kit",
      },
    ]);
  });

  it("includes inactive products, zero stock, and fallback categories when exporting all", () => {
    const rows = buildProductExportRows(products, categories);
    expect(rows).toHaveLength(2);
    expect(rows[1]).toMatchObject({
      name: "Sensor",
      categories: "Sensors",
      stock: 0,
      status: "Inactive",
    });
  });

  it("handles a product with a missing name without blocking export", () => {
    const rows = buildProductExportRows(
      [{ ...products[0], name: "" }],
      categories,
    );
    expect(rows[0].url).toBe("https://tinkro.in/product/kit-1");
  });
});
