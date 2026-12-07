import { Link } from "@tanstack/react-router";
import {
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  ShoppingBag,
  ShoppingCart,
} from "lucide-react";
import { useState } from "react";
import { useCartStore } from "../store/cartStore";

const WHATSAPP_URL = "https://wa.me/919644525429";
const COLLAPSE_KEY = "tinkro_sticky_bar_collapsed";

export function MobileStickyBar() {
  const itemCount = useCartStore((s) => s.itemCount);
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return sessionStorage.getItem(COLLAPSE_KEY) === "1";
    } catch {
      return false;
    }
  });

  const toggle = () => {
    const next = !collapsed;
    setCollapsed(next);
    try {
      sessionStorage.setItem(COLLAPSE_KEY, next ? "1" : "0");
    } catch {
      // State still applies for this page view.
    }
  };

  return (
    <>
      {!collapsed && <div className="h-16 lg:hidden" aria-hidden="true" />}
      <nav
        aria-label="Quick actions"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-white/10 backdrop-blur-xl transition-transform duration-300 ease-out"
        style={{
          background: "oklch(0.10 0.04 250 / 0.94)",
          paddingBottom: "env(safe-area-inset-bottom)",
          transform: collapsed ? "translateX(100%)" : "translateX(0)",
        }}
        data-ocid="mobile-sticky-bar"
      >
        <button
          type="button"
          onClick={toggle}
          aria-label={collapsed ? "Show quick actions" : "Hide quick actions"}
          aria-expanded={!collapsed}
          className={`absolute flex h-12 w-8 items-center justify-center rounded-l-2xl text-white shadow-lg ${
            collapsed
              ? "bottom-3 left-0 -translate-x-full"
              : "bottom-full right-0 mb-3"
          }`}
          style={{
            background: "linear-gradient(135deg, #F47B20 0%, #F5A623 100%)",
            boxShadow: "-4px 0 16px rgba(244,123,32,0.35)",
          }}
          data-ocid="mobile-sticky-bar-toggle"
        >
          {collapsed ? (
            <ChevronLeft className="h-5 w-5" />
          ) : (
            <ChevronRight className="h-5 w-5" />
          )}
        </button>
        <div className="grid grid-cols-3 gap-2 px-3 py-2">
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-11 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 text-sm font-semibold text-white"
          >
            <MessageCircle className="h-4 w-4 text-green-400" />
            Chat
          </a>
          <Link
            to="/products"
            className="flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white"
            style={{ background: "linear-gradient(135deg, #F47B20 0%, #F5A623 100%)" }}
          >
            <ShoppingBag className="h-4 w-4" />
            Shop
          </Link>
          <Link
            to="/checkout"
            className="relative flex h-11 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 text-sm font-semibold text-white"
          >
            <ShoppingCart className="h-4 w-4" />
            Cart
            {itemCount > 0 && (
              <span className="absolute right-3 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] font-bold">
                {itemCount > 99 ? "99+" : itemCount}
              </span>
            )}
          </Link>
        </div>
      </nav>
    </>
  );
}
