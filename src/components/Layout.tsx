import { useRouter, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { createContext, useContext, useEffect } from "react";
import { BannerTicker } from "./BannerTicker";
import { CompareBar } from "./CompareBar";
import { Footer } from "./Footer";
import { MobileStickyBar } from "./MobileStickyBar";
import { Navbar } from "./Navbar";
import { PWAInstallBanner } from "./PWAInstallBanner";
import { PopupBanners } from "./PopupBanners";
import { ToastContainer, useToast } from "./Toast";
import { WhatsAppFloatingButton } from "./WhatsAppFloatingButton";
import { WishlistSync } from "./WishlistSync";

interface ToastContextValue {
  addToast: (message: string, type?: "success" | "error" | "info") => void;
}

const ToastContext = createContext<ToastContextValue>({ addToast: () => {} });

export function useToastContext() {
  return useContext(ToastContext);
}

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { toasts, addToast, dismiss } = useToast();
  // Use router state to get current location
  const location = useRouterState({ select: (s) => s.location });
  const isDashboardRoute = location.pathname.startsWith("/dashboard");
  const isAdminRoute = location.pathname.startsWith("/admin");
  const showPublicChrome = !isDashboardRoute && !isAdminRoute;
  const isHomeRoute = location.pathname === "/";
  const showStickyBar = showPublicChrome && location.pathname === "/products";

  useEffect(() => {
    const manifest = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
    if (manifest) {
      manifest.href = isAdminRoute ? "/admin-manifest.json" : "/manifest.json";
    }
    const appleTitle = document.querySelector<HTMLMetaElement>(
      'meta[name="apple-mobile-web-app-title"]',
    );
    if (appleTitle) appleTitle.content = isAdminRoute ? "Tinkro Admin" : "Tinkro";
  }, [isAdminRoute]);

  // Scroll to top on every route change (by location)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [location.pathname, location.search]);

  return (
    <ToastContext.Provider value={{ addToast }}>
      <div className="min-h-screen flex flex-col bg-background">
        {showPublicChrome && <BannerTicker />}
        {showPublicChrome && (
          <Navbar />
        )}
        <main
          className={`flex-1 bg-background ${
            isDashboardRoute || isAdminRoute
              ? ""
              : isHomeRoute
                ? ""
                : "pt-20 lg:pt-24"
          }`}
        >
          {children}
        </main>
        {!isDashboardRoute && !isAdminRoute && <Footer />}
        {showStickyBar && <MobileStickyBar />}
        {showPublicChrome && <WhatsAppFloatingButton aboveMobileBar={showStickyBar} />}
        <ToastContainer toasts={toasts} onDismiss={dismiss} />
        {showPublicChrome && <PopupBanners />}
        {showPublicChrome && <PWAInstallBanner />}
        {showPublicChrome && <CompareBar />}
        <WishlistSync />
      </div>
    </ToastContext.Provider>
  );
}
