import type { AdminBanner } from "@/types/admin";

export function getBannerLink(
  banner: Pick<AdminBanner, "productId" | "ctaLink">,
): string | undefined {
  const productId = banner.productId?.trim();
  if (productId) return `/product/${encodeURIComponent(productId)}--`;
  return banner.ctaLink?.trim() || undefined;
}
