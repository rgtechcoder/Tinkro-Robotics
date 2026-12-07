import type { AdminProduct } from "@/types/admin";

export function getKitContents(
  product: Pick<AdminProduct, "kitContents" | "packageContents">,
): string[] {
  return [
    ...new Set(
      [...(product.kitContents ?? []), ...(product.packageContents ?? [])]
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ];
}
