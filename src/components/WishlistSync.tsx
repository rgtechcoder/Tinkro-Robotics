import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { useEffect } from "react";
import { auth, db } from "../lib/firebase";
import { diffWishlists, mergeWishlists } from "../lib/wishlistSync";
import { useWishlistStore } from "../store/wishlistStore";
import type { WishlistItem } from "../types";

function writeItem(uid: string, item: WishlistItem) {
  return setDoc(doc(db, "users", uid, "wishlist", item.productId), {
    productId: item.productId,
    name: item.name,
    image: item.image,
    price: item.price,
    addedAt: serverTimestamp(),
  });
}

/** Keeps the wishlist in sync with Firestore while a customer is signed in. */
export function WishlistSync() {
  useEffect(() => {
    let unsubscribeStore: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      unsubscribeStore?.();
      unsubscribeStore = null;
      if (!user) return;
      const uid = user.uid;

      try {
        const snap = await getDocs(collection(db, "users", uid, "wishlist"));
        const remote: WishlistItem[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            productId: String(data.productId ?? d.id),
            name: String(data.name ?? ""),
            image: String(data.image ?? ""),
            price: Number(data.price ?? 0),
          };
        });
        const store = useWishlistStore.getState();
        const merged = mergeWishlists(store.items, remote);
        const { added } = diffWishlists(remote, merged);
        await Promise.all(added.map((item) => writeItem(uid, item)));
        useWishlistStore.setState({ items: merged, itemCount: merged.length });
      } catch {
        // Wishlist keeps working locally if sync is unavailable.
        return;
      }

      let previous = useWishlistStore.getState().items;
      unsubscribeStore = useWishlistStore.subscribe((state) => {
        const { added, removed } = diffWishlists(previous, state.items);
        previous = state.items;
        for (const item of added) void writeItem(uid, item).catch(() => {});
        for (const id of removed) {
          void deleteDoc(doc(db, "users", uid, "wishlist", id)).catch(() => {});
        }
      });
    });

    return () => {
      unsubscribeStore?.();
      unsubscribeAuth();
    };
  }, []);

  return null;
}
