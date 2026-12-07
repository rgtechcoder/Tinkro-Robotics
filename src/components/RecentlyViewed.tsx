import { Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { useRecentlyViewedStore } from "../store/recentlyViewedStore";

export function RecentlyViewed({ excludeId }: { excludeId?: string }) {
  const items = useRecentlyViewedStore((s) => s.items);
  const visible = useMemo(
    () => items.filter((i) => i.productId !== excludeId).slice(0, 8),
    [items, excludeId],
  );
  if (visible.length === 0) return null;

  return (
    <section className="py-8 px-4" style={{ background: "oklch(0.1 0.04 250)" }} data-ocid="recently-viewed">
      <div className="max-w-6xl mx-auto">
        <h2 className="font-display font-bold text-xl text-white mb-4">Recently viewed</h2>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {visible.map((p) => (
            <Link
              key={p.productId}
              to="/product/$slug"
              params={{ slug: p.slug }}
              className="shrink-0 w-36 rounded-xl border border-white/10 bg-white/5 overflow-hidden hover:border-[#F47B20]/60"
            >
              <img src={p.image || "/placeholder.jpg"} alt={p.name} loading="lazy" className="w-full h-28 object-cover" />
              <div className="p-2">
                <p className="text-xs text-white line-clamp-2 font-body">{p.name}</p>
                <p className="text-xs text-[#F5A623] font-semibold mt-1">₹{p.price.toLocaleString("en-IN")}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
