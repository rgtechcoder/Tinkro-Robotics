import { Link } from "@tanstack/react-router";
import { GitCompare, X } from "lucide-react";
import { useCompareStore } from "../store/compareStore";

export function CompareBar() {
  const count = useCompareStore((s) => s.ids.length);
  const clear = useCompareStore((s) => s.clear);

  if (count === 0) return null;

  return (
    <div
      className="fixed bottom-20 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full border border-slate-200 bg-white px-4 py-2 shadow-xl lg:bottom-6"
      data-ocid="compare-bar"
      role="status"
    >
      <GitCompare className="h-4 w-4 text-[#F47B20]" />
      <span className="text-sm font-semibold text-slate-900">
        {count} selected
      </span>
      <Link
        to="/compare"
        className="rounded-full px-3 py-1.5 text-xs font-semibold text-white"
        style={{ background: "linear-gradient(135deg, #F47B20 0%, #F5A623 100%)" }}
        data-ocid="compare-bar-open"
      >
        Compare
      </Link>
      <button
        type="button"
        onClick={clear}
        aria-label="Clear compare list"
        className="text-slate-500 hover:text-slate-900"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
