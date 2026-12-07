import { create } from "zustand";
import { persist } from "zustand/middleware";

export const COMPARE_LIMIT = 4;

interface CompareState {
  ids: string[];
  /** Returns false when the list is full and the id could not be added. */
  toggle: (id: string) => boolean;
  remove: (id: string) => void;
  has: (id: string) => boolean;
  clear: () => void;
}

export const useCompareStore = create<CompareState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) => {
        const { ids } = get();
        if (ids.includes(id)) {
          set({ ids: ids.filter((i) => i !== id) });
          return true;
        }
        if (ids.length >= COMPARE_LIMIT) return false;
        set({ ids: [...ids, id] });
        return true;
      },
      remove: (id) => set((s) => ({ ids: s.ids.filter((i) => i !== id) })),
      has: (id) => get().ids.includes(id),
      clear: () => set({ ids: [] }),
    }),
    { name: "tinkro-compare" },
  ),
);
