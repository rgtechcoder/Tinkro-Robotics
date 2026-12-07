import type { AdminCategory, AdminProduct } from "@/types/admin";
import type { ExportColumn } from "./exportService";
import { SITE_URL } from "./seo";
import { getProductRouteParam } from "./slug";

export const PRODUCT_EXPORT_COLUMNS: ExportColumn[] = [
  { key: "id", header: "Product ID" },
  { key: "name", header: "Product Name" },
  { key: "sku", header: "SKU" },
  { key: "categories", header: "Categories" },
  { key: "price", header: "Price (INR)" },
  { key: "originalPrice", header: "Original Price (INR)" },
  { key: "stock", header: "Stock" },
  { key: "status", header: "Status" },
  { key: "url", header: "Product URL" },
];

export function buildProductExportRows(
  products: AdminProduct[],
  categories: AdminCategory[],
): Record<string, unknown>[] {
  const categoryNames = new Map(
    categories.map((category) => [category.id, category.name]),
  );

  return products.map((product) => {
    const categoryIds = product.categoryIds?.length
      ? product.categoryIds
      : product.categoryId
        ? [product.categoryId]
        : [];
    const names = [...new Set(categoryIds)]
      .map((id) => categoryNames.get(id))
      .filter((name): name is string => Boolean(name));

    return {
      id: product.id,
      name: product.name,
      sku: product.sku,
      categories: names.length ? names.join(", ") : product.category,
      price: product.price,
      originalPrice: product.originalPrice,
      stock: product.stock,
      status: product.isActive !== false ? "Active" : "Inactive",
      url: `${SITE_URL}/product/${getProductRouteParam({ ...product, name: product.name || "" })}`,
    };
  });
}
