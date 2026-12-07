import { Link } from "@tanstack/react-router";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { BellRing, ChevronRight, MessageCircle, Tag } from "lucide-react";
import { useState } from "react";
import { db } from "../lib/firebase";
import {
  buildWhatsAppUrl,
  EMI_MONTHS,
  emiPerMonth,
  normalizeContact,
  productWhatsAppMessage,
} from "../lib/commerce";
import { useBanners } from "../lib/publicDataService";
import { useToastContext } from "./Layout";

interface Props {
  productId: string;
  name: string;
  price: number;
  inStock: boolean;
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.05 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88zM20.52 3.45A11.8 11.8 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.17-3.48-8.41z" />
    </svg>
  );
}

function NotifyMe({ productId, name }: { productId: string; name: string }) {
  const { addToast } = useToastContext();
  const [contact, setContact] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = normalizeContact(contact);
    if (!normalized) {
      addToast("Enter a valid email or 10-digit mobile number", "error");
      return;
    }
    setBusy(true);
    try {
      await addDoc(collection(db, "stockAlerts"), {
        productId,
        productName: name,
        contact: normalized,
        createdAt: serverTimestamp(),
      });
      setDone(true);
      addToast("We will notify you as soon as it is back in stock", "success");
    } catch {
      addToast("Could not save your request, please try again later", "error");
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <p className="text-sm text-emerald-300 font-body">
        ✓ Done! We will notify you when the product is back in stock.
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col sm:flex-row gap-2">
      <input
        value={contact}
        onChange={(e) => setContact(e.target.value)}
        placeholder="Email or mobile number"
        aria-label="Email or mobile number for restock alert"
        className="flex-1 min-w-0 rounded-lg bg-white/10 border border-white/20 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#F47B20]"
      />
      <button
        type="submit"
        disabled={busy}
        className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white bg-[#F47B20] hover:bg-[#F5A623] disabled:opacity-60"
      >
        <BellRing className="w-4 h-4" />
        {busy ? "Saving…" : "Notify me"}
      </button>
    </form>
  );
}

export function ProductExtras({ productId, name, price, inStock }: Props) {
  const { banners } = useBanners();
  const offer = banners.find(
    (b) => b.isActive && b.type === "banner" && !b.imageUrl && !b.videoUrl && b.title?.trim(),
  );
  const emi = emiPerMonth(price);
  const url = typeof window !== "undefined" ? window.location.href : "";

  return (
    <section
      className="px-4 py-6"
      style={{ background: "oklch(0.1 0.04 250)" }}
      data-ocid="product-extras"
    >
      <div className="max-w-5xl mx-auto grid gap-3 md:grid-cols-2">
        {offer && (
          <div className="md:col-span-2 flex items-center gap-3 rounded-xl border border-[#F47B20]/40 bg-[#F47B20]/10 px-4 py-3 text-sm text-white font-body">
            <Tag className="w-4 h-4 text-[#F5A623] shrink-0" />
            <span className="font-semibold">{offer.title}</span>
            {offer.ctaText && offer.ctaLink ? (
              <Link to={offer.ctaLink as "/"} className="ml-auto text-[#F5A623] underline whitespace-nowrap">
                {offer.ctaText}
              </Link>
            ) : null}
          </div>
        )}

        {emi ? (
          <p className="md:col-span-2 text-sm text-[#F5A623] font-semibold font-body px-1">
            EMI ₹{emi.toLocaleString("en-IN")}/month se ({EMI_MONTHS} months)
          </p>
        ) : null}

        <a
          href={buildWhatsAppUrl(productWhatsAppMessage(name, url))}
          target="_blank"
          rel="noopener noreferrer"
          className="md:col-span-2 flex items-center gap-3 rounded-2xl border border-emerald-400/30 bg-gradient-to-r from-emerald-500/20 to-emerald-600/10 p-3 sm:p-4 active:scale-[0.99] transition-transform"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
            <WhatsAppIcon className="w-6 h-6" />
          </span>
          <span className="min-w-0 flex-1 font-body">
            <span className="block text-sm sm:text-base font-semibold text-white">
              Order on WhatsApp
            </span>
            <span className="block text-xs text-white/60 truncate">
              Quick reply • Order & support
            </span>
          </span>
          <ChevronRight className="w-5 h-5 text-emerald-300 shrink-0" />
        </a>

        {!inStock && (
          <div className="md:col-span-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
            <p className="text-sm text-white font-semibold mb-2 font-body">
              Out of stock? Get notified when it is back
            </p>
            <NotifyMe productId={productId} name={name} />
          </div>
        )}
      </div>
    </section>
  );
}
