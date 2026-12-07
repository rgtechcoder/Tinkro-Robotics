import type { WishlistItem } from "@/types";

/** Union of two wishlists keyed by productId. Local entries win on conflict. */
export function mergeWishlists(
  local: WishlistItem[],
  remote: WishlistItem[],
): WishlistItem[] {
  const map = new Map<string, WishlistItem>();
  for (const item of remote) map.set(item.productId, item);
  for (const item of local) map.set(item.productId, item);
  return Array.from(map.values());
}

/** Product ids that must be written to / removed from the remote copy. */
export function diffWishlists(
  previous: WishlistItem[],
  next: WishlistItem[],
): { added: WishlistItem[]; removed: string[] } {
  const prevIds = new Set(previous.map((i) => i.productId));
  const nextIds = new Set(next.map((i) => i.productId));
  return {
    added: next.filter((i) => !prevIds.has(i.productId)),
    removed: previous.filter((i) => !nextIds.has(i.productId)).map((i) => i.productId),
  };
}
