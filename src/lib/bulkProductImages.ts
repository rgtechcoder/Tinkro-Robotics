import { validateAdminUploadFile } from "./adminUploadValidation";

export interface ImageProduct {
  id: string;
  name: string;
  sku?: string;
}

export interface ProductImageGroup {
  product: ImageProduct;
  files: File[];
}

export interface ProductImagePlan {
  groups: ProductImageGroup[];
  errors: string[];
}

function normalizeSku(sku: string): string {
  return sku.trim().toUpperCase();
}

export function planProductImages(
  files: File[],
  products: ImageProduct[],
): ProductImagePlan {
  const productsBySku = new Map<string, ImageProduct[]>();
  for (const product of products) {
    const sku = normalizeSku(product.sku || "");
    if (!sku) continue;
    productsBySku.set(sku, [...(productsBySku.get(sku) || []), product]);
  }

  const errors: string[] = [];
  const groups = new Map<string, ProductImageGroup>();
  const seenNames = new Set<string>();

  for (const file of files) {
    const validation = validateAdminUploadFile(file, "image");
    if (!validation.ok) {
      errors.push(`${file.name}: ${validation.message}`);
      continue;
    }

    const filenameKey = file.name.toLowerCase();
    if (seenNames.has(filenameKey)) {
      errors.push(`${file.name}: duplicate filename in selected folder.`);
      continue;
    }
    seenNames.add(filenameKey);

    const basename = file.name.replace(/\.[^.]+$/, "");
    const exact = normalizeSku(basename);
    const numbered = normalizeSku(basename.replace(/_\d+$/, ""));
    const candidates = [...new Set([exact, numbered])].filter((sku) =>
      productsBySku.has(sku),
    );
    if (candidates.length === 0) {
      errors.push(`${file.name}: no product found for this SKU.`);
      continue;
    }
    if (candidates.length > 1) {
      errors.push(
        `${file.name}: ambiguous SKU; matches more than one product SKU.`,
      );
      continue;
    }
    const matches = productsBySku.get(candidates[0]) || [];
    if (matches.length !== 1) {
      errors.push(
        `${file.name}: duplicate SKU "${candidates[0]}" on ${matches.length} products.`,
      );
      continue;
    }
    const product = matches[0];
    const group = groups.get(product.id) || { product, files: [] };
    group.files.push(file);
    groups.set(product.id, group);
  }

  for (const group of groups.values()) {
    const positionOf = (file: File) => {
      const basename = file.name.replace(/\.[^.]+$/, "");
      const suffix = normalizeSku(basename).slice(
        normalizeSku(group.product.sku || "").length,
      );
      return suffix ? Number(suffix.slice(1)) : 0;
    };
    group.files.sort((a, b) => positionOf(a) - positionOf(b));
    const positions = new Set<string>();
    for (const file of group.files) {
      const position = String(positionOf(file));
      if (positions.has(position)) {
        errors.push(
          `${file.name}: duplicate image position for SKU "${group.product.sku}".`,
        );
      }
      positions.add(position);
    }
    if (group.files.length > 5) {
      errors.push(
        `${group.product.sku}: ${group.files.length} images selected; maximum is 5 per product.`,
      );
    }
  }

  return { groups: [...groups.values()], errors };
}
