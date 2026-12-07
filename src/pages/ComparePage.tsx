import { Link } from "@tanstack/react-router";
import { GitCompare, ShoppingCart, X } from "lucide-react";
import { useEffect, useMemo } from "react";
import { useToastContext } from "../components/Layout";
import { useProducts } from "../lib/publicDataService";
import { upsertMetaTag } from "../lib/seo";
import { getProductRouteParam } from "../lib/slug";
import { useCartStore } from "../store/cartStore";
import { useCompareStore } from "../store/compareStore";
import type { AdminProduct } from "../types/admin";

function inStock(p: AdminProduct) {
  return p.inStock !== false && Number(p.stock ?? 0) > 0;
}

function specValue(p: AdminProduct, key: string): string {
  const value = p.specifications?.[key];
  if (value === undefined || value === null || value === "") return "—";
  return Array.isArray(value) ? value.join(", ") : String(value);
}

export function ComparePage() {
  const ids = useCompareStore((s) => s.ids);
  const remove = useCompareStore((s) => s.remove);
  const clear = useCompareStore((s) => s.clear);
  const addItem = useCartStore((s) => s.addItem);
  const { addToast } = useToastContext();
  const { products, loading } = useProducts();

  useEffect(() => {
    document.title = "Compare Products | Tinkro";
    upsertMetaTag("name", "robots", "noindex,follow");
  }, []);

  const selected = useMemo(
    () =>
      ids
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is AdminProduct => Boolean(p)),
    [ids, products],
  );

  const specKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const p of selected) {
      for (const key of Object.keys(p.specifications ?? {})) keys.add(key);
    }
    return Array.from(keys).slice(0, 12);
  }, [selected]);

  if (!loading && selected.length === 0) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 text-center">
        <GitCompare className="mb-4 h-10 w-10 text-[#F47B20]" />
        <h1 className="mb-2 text-2xl font-bold text-foreground">
          Nothing to compare yet
        </h1>
        <p className="mb-6 text-muted-foreground">
          Tap the compare icon on up to 4 products to see them side by side.
        </p>
        <Link
          to="/products"
          className="rounded-xl px-5 py-3 text-sm font-semibold text-white"
          style={{ background: "linear-gradient(135deg, #F47B20 0%, #F5A623 100%)" }}
        >
          Browse Products
        </Link>
      </div>
    );
  }

  const rows: { label: string; render: (p: AdminProduct) => React.ReactNode }[] = [
    {
      label: "Price",
      render: (p) => (
        <span className="font-bold">₹{p.price.toLocaleString("en-IN")}</span>
      ),
    },
    { label: "Category", render: (p) => p.category || "—" },
    { label: "Brand", render: (p) => p.brand || "—" },
    {
      label: "Rating",
      render: (p) =>
        p.rating > 0 ? `${p.rating.toFixed(1)} (${p.reviews ?? 0})` : "—",
    },
    {
      label: "Availability",
      render: (p) => (
        <span className={inStock(p) ? "text-green-600" : "text-red-600"}>
          {inStock(p) ? "In stock" : "Out of stock"}
        </span>
      ),
    },
    { label: "Warranty", render: (p) => p.warranty || "—" },
    ...specKeys.map((key) => ({
      label: key,
      render: (p: AdminProduct) => specValue(p, key),
    })),
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Compare Products</h1>
        <button
          type="button"
          onClick={clear}
          className="text-sm text-muted-foreground underline"
        >
          Clear all
        </button>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead>
            <tr>
              <th className="w-36 p-3 text-left text-xs uppercase tracking-wider text-slate-500" />
              {selected.map((p) => (
                <th key={p.id} className="relative p-3 align-top">
                  <button
                    type="button"
                    onClick={() => remove(p.id)}
                    aria-label={`Remove ${p.name} from compare`}
                    className="absolute right-2 top-2 text-slate-400 hover:text-slate-900"
                  >
                    <X className="h-4 w-4" />
                  </button>
                  <Link
                    to="/product/$slug"
                    params={{ slug: getProductRouteParam(p) }}
                    className="flex flex-col items-center gap-2"
                  >
                    <img
                      src={p.image}
                      alt={p.name}
                      width={120}
                      height={120}
                      loading="lazy"
                      className="h-28 w-28 object-contain"
                    />
                    <span className="line-clamp-2 text-center text-sm font-semibold text-slate-900">
                      {p.name}
                    </span>
                  </Link>
                  <button
                    type="button"
                    disabled={!inStock(p)}
                    onClick={() => {
                      addItem(
                        {
                          productId: p.id,
                          name: p.name,
                          image: p.images?.[0] ?? p.image ?? "/placeholder.jpg",
                          price: p.price,
                          minOrderQty: p.minOrderQty,
                        },
                        1,
                      );
                      addToast(`${p.name} added to cart`, "success");
                    }}
                    className="mx-auto mt-3 flex items-center gap-1.5 rounded-xl border border-[#F47B20] px-3 py-1.5 text-xs font-semibold text-[#F47B20] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ShoppingCart className="h-3.5 w-3.5" />
                    Add to cart
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-t border-slate-100">
                <th className="p-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {row.label}
                </th>
                {selected.map((p) => (
                  <td key={p.id} className="p-3 text-center text-slate-800">
                    {row.render(p)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
