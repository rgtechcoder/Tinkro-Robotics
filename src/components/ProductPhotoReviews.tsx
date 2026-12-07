import { Link } from "@tanstack/react-router";
import { onAuthStateChanged, type User } from "firebase/auth";
import {
  addDoc,
  collection,
  getDocs,
  query,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { Camera, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { auth, db, storage } from "../lib/firebase";
import { useToastContext } from "./Layout";

interface PhotoReview {
  id: string;
  name: string;
  rating: number;
  content: string;
  photos: string[];
}

const MAX_PHOTOS = 3;
const MAX_BYTES = 5 * 1024 * 1024;

export function ProductPhotoReviews({ productId }: { productId: string }) {
  const { addToast } = useToastContext();
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [reviews, setReviews] = useState<PhotoReview[]>([]);
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  useEffect(() => {
    let cancelled = false;
    getDocs(
      query(
        collection(db, "product_reviews"),
        where("productId", "==", productId),
        where("status", "==", "approved"),
      ),
    )
      .then((snap) => {
        if (cancelled) return;
        setReviews(
          snap.docs
            .map((d) => {
              const x = d.data();
              return {
                id: d.id,
                name: String(x.userName ?? "Customer"),
                rating: Number(x.rating ?? 5),
                content: String(x.content ?? ""),
                photos: Array.isArray(x.photos) ? (x.photos as string[]) : [],
              };
            })
            .filter((r) => r.photos.length > 0),
        );
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [productId]);

  const pickFiles = (list: FileList | null) => {
    const picked = Array.from(list ?? []).filter(
      (f) => f.type.startsWith("image/") && f.size <= MAX_BYTES,
    );
    if (picked.length < (list?.length ?? 0)) {
      addToast("Only images up to 5MB are allowed", "error");
    }
    setFiles(picked.slice(0, MAX_PHOTOS));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const text = content.trim();
    if (text.length < 10) {
      addToast("Please write at least 10 characters", "error");
      return;
    }
    setBusy(true);
    try {
      const urls: string[] = [];
      for (const file of files) {
        const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const r = ref(storage, `review-photos/${user.uid}/${Date.now()}-${safe}`);
        await uploadBytes(r, file, { contentType: file.type });
        urls.push(await getDownloadURL(r));
      }
      await addDoc(collection(db, "product_reviews"), {
        productId,
        userId: user.uid,
        userName: user.displayName || "Customer",
        rating,
        content: text.slice(0, 1500),
        photos: urls,
        status: "pending",
        createdAt: serverTimestamp(),
      });
      setSubmitted(true);
      setContent("");
      setFiles([]);
      addToast("Review submitted. It will appear after approval", "success");
    } catch {
      addToast("Could not submit review, please try again", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="py-10 px-4" style={{ background: "oklch(0.12 0.04 250)" }} data-ocid="photo-reviews">
      <div className="max-w-4xl mx-auto">
        {reviews.length > 0 && (
          <div className="mb-8">
            <h2 className="font-display font-bold text-xl text-white mb-4">Customer photos</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {reviews.map((r) => (
                <div key={r.id} className="rounded-xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center gap-1 text-[#F5A623] mb-1">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                    <span className="ml-2 text-sm text-white/70">{r.name}</span>
                  </div>
                  <p className="text-sm text-white/80 font-body mb-3">{r.content}</p>
                  <div className="flex gap-2">
                    {r.photos.map((src) => (
                      <a key={src} href={src} target="_blank" rel="noopener noreferrer">
                        <img src={src} alt="Customer review" loading="lazy" className="w-20 h-20 object-cover rounded-lg" />
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <h2 className="font-display font-bold text-xl text-white mb-3">Write a review</h2>
        {!user ? (
          <p className="text-sm text-white/70 font-body">
            Please{" "}
            <Link to="/login" className="text-[#F5A623] underline">
              log in
            </Link>
            .
          </p>
        ) : submitted ? (
          <p className="text-sm text-emerald-300 font-body">Thanks! Your review will be published after moderation.</p>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <div className="flex gap-1" role="radiogroup" aria-label="Rating">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-label={`${n} star`}
                  onClick={() => setRating(n)}
                  className="p-1"
                >
                  <Star className={`w-6 h-6 ${n <= rating ? "fill-[#F5A623] text-[#F5A623]" : "text-white/30"}`} />
                </button>
              ))}
            </div>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              maxLength={1500}
              rows={4}
              placeholder="Share your experience…"
              className="w-full rounded-lg bg-white/10 border border-white/20 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#F47B20]"
            />
            <label className="inline-flex items-center gap-2 text-sm text-white/80 cursor-pointer">
              <Camera className="w-4 h-4" />
              Add photos (max {MAX_PHOTOS})
              <input type="file" accept="image/*" multiple hidden onChange={(e) => pickFiles(e.target.files)} />
            </label>
            {files.length > 0 && (
              <div className="flex gap-2">
                {files.map((f) => (
                  <img key={f.name + f.size} src={URL.createObjectURL(f)} alt="" className="w-16 h-16 object-cover rounded-lg" />
                ))}
              </div>
            )}
            <button
              type="submit"
              disabled={busy}
              className="rounded-lg px-5 py-2 text-sm font-semibold text-white bg-[#F47B20] hover:bg-[#F5A623] disabled:opacity-60"
            >
              {busy ? "Submitting…" : "Submit review"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
