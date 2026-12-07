import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { matchesBannerProductSearch } from "@/lib/bannerProductSearch";
import type { AdminProduct } from "@/types/admin";
import { useState } from "react";

type ProductOption = Pick<AdminProduct, "id" | "name" | "category" | "sku">;

export function BannerProductPicker({
  products,
  productId,
  onChange,
  disabled,
}: {
  products: ProductOption[];
  productId: string;
  onChange: (productId: string) => void;
  disabled: boolean;
}) {
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const matches = products.filter((product) =>
    matchesBannerProductSearch(product, query),
  );
  const selectedProduct = products.find((product) => product.id === productId);
  const selectedOutsideResults =
    productId && !matches.some((product) => product.id === productId);

  return (
    <div className="space-y-2">
      <Label htmlFor="banner-product-search">Search products</Label>
      <Input
        id="banner-product-search"
        placeholder="Search kit name, category or SKU (e.g. toll arduino)"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        disabled={disabled}
      />
      <Label htmlFor="banner-product">Link slide to product</Label>
      <select
        id="banner-product"
        size={6}
        value={productId}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        className="block h-48 w-full overflow-y-auto rounded-md border border-input bg-background p-1 text-sm text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
      >
        <option value="">No linked product</option>
        {selectedOutsideResults && (
          <option value={productId}>
            {selectedProduct
              ? `${selectedProduct.name} (currently linked)`
              : "Linked product unavailable"}
          </option>
        )}
        {matches.map((product) => (
          <option key={product.id} value={product.id}>
            {product.name}
            {product.category ? ` — ${product.category}` : ""}
          </option>
        ))}
      </select>
      {query && matches.length === 0 && (
        <p className="text-xs text-muted-foreground">
          No products match your search.
        </p>
      )}
    </div>
  );
}
