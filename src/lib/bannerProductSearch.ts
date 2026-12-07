import { normalizeText } from "@/lib/fuzzy";
import type { AdminProduct } from "@/types/admin";

type SearchableProduct = Pick<AdminProduct, "name" | "category" | "sku">;

export function matchesBannerProductSearch(
  product: SearchableProduct,
  search: string,
): boolean {
  const tokens = normalizeText(search).split(" ").filter(Boolean);
  const searchableText = normalizeText(
    [product.name, product.category, product.sku].filter(Boolean).join(" "),
  );
  return tokens.every((token) => searchableText.includes(token));
}
