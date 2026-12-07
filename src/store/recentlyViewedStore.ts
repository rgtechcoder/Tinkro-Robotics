import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface RecentlyViewedItem {
  productId: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  viewedAt: number;
}

export const RECENTLY_VIEWED_LIMIT = 10;

interface RecentlyViewedState {
  items: RecentlyViewedItem[];
  record: (item: Omit<RecentlyViewedItem, "viewedAt">) => void;
  clear: () => void;
}

export const useRecentlyViewedStore = create<RecentlyViewedState>()(
  persist(
    (set) => ({
      items: [],
      record: (item) =>
        set((state) => {
          if (!item.productId) return state;
          const rest = state.items.filter((i) => i.productId !== item.productId);
          return {
            items: [{ ...item, viewedAt: Date.now() }, ...rest].slice(
              0,
              RECENTLY_VIEWED_LIMIT,
            ),
          };
        }),
      clear: () => set({ items: [] }),
    }),
    { name: "tinkro-recently-viewed" },
  ),
);
