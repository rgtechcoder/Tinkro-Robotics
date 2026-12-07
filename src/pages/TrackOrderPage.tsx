import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { doc, getDoc } from "firebase/firestore";
import { ORDER_STEPS, orderStepIndex } from "../lib/analytics";
import { auth, db } from "../lib/firebase";
import { upsertLinkTag, upsertMetaTag } from "../lib/seo";

export function TrackOrderPage() {
  const [orderId, setOrderId] = useState("");
  const [state, setState] = useState<
    "idle" | "loading" | "found" | "notfound"
  >("idle");
  const [order, setOrder] = useState<{
    status: string;
    trackingId?: string;
    estimatedDelivery?: string;
  } | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const title = "Track Order | Tinkro Support";
    const description =
      "Track your Tinkro order status using your order ID or log in to view dashboard updates.";
    const canonicalUrl = "https://tinkro.in/track-order";

    document.title = title;
    upsertLinkTag("canonical", canonicalUrl);
    upsertMetaTag("name", "description", description);
    upsertMetaTag("name", "robots", "noindex,follow");
    upsertMetaTag("property", "og:title", title);
    upsertMetaTag("property", "og:description", description);
    upsertMetaTag("property", "og:type", "website");
    upsertMetaTag("property", "og:url", canonicalUrl);
  }, []);

  async function handleTrack() {
    const id = orderId.trim();
    if (!id) return;
    const user = auth.currentUser;
    if (!user) {
      navigate({ to: "/login" });
      return;
    }
    setState("loading");
    try {
      const snap = await getDoc(doc(db, "orders", id));
      const data = snap.exists() ? snap.data() : null;
      if (!data || data.userId !== user.uid) {
        setState("notfound");
        return;
      }
      setOrder({
        status: String(data.status ?? "placed"),
        trackingId: data.trackingId ? String(data.trackingId) : undefined,
        estimatedDelivery: data.estimatedDelivery
          ? String(data.estimatedDelivery)
          : undefined,
      });
      setState("found");
    } catch {
      setState("notfound");
    }
  }

  return (
    <section className="pt-24 pb-16">
      <div className="container max-w-4xl mx-auto px-4 sm:px-6">
        <p className="text-xs uppercase tracking-widest text-muted-foreground">
          Support
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-foreground mt-2">
          Track Order
        </h1>
        <p className="text-sm text-muted-foreground mt-3">
          Enter your order ID to view the latest status. For full tracking,
          please log in to your dashboard.
        </p>

        <div className="mt-8 rounded-2xl border border-border/60 bg-card/60 backdrop-blur-sm p-6">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
            Order ID
          </label>
          <div className="mt-2 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="e.g. TKR-20260423-XXXXXX"
              className="h-11 flex-1 rounded-xl border border-border/60 bg-background/60 px-4 text-sm text-foreground placeholder:text-muted-foreground/60"
            />
            <button
              type="button"
              onClick={() => void handleTrack()}
              disabled={state === "loading"}
              className="h-11 px-5 rounded-xl text-sm font-semibold text-white transition-smooth"
              style={{
                background:
                  "linear-gradient(135deg, #F47B20 0%, #F5A623 100%)",
              }}
            >
              Track
            </button>
          </div>
          {state === "notfound" && (
            <p className="mt-3 text-sm text-red-500" role="alert">
              Order not found. Check the order ID and log in with the account used to place the order.
            </p>
          )}
          {state === "found" && order && (
            <div className="mt-5" data-ocid="order-stepper">
              {order.status === "cancelled" ? (
                <p className="text-sm font-semibold text-red-500">
                  This order was cancelled.
                </p>
              ) : (
                <ol className="flex items-start">
                  {ORDER_STEPS.map((step, i) => {
                    const active = i <= orderStepIndex(order.status);
                    return (
                      <li key={step} className="flex-1 text-center text-xs">
                        <div
                          className={`mx-auto h-7 w-7 rounded-full flex items-center justify-center font-bold ${active ? "bg-[#F47B20] text-white" : "bg-muted text-muted-foreground"}`}
                        >
                          {i + 1}
                        </div>
                        <p
                          className={`mt-1 capitalize ${active ? "text-foreground font-medium" : "text-muted-foreground"}`}
                        >
                          {step}
                        </p>
                      </li>
                    );
                  })}
                </ol>
              )}
              {order.trackingId && (
                <p className="mt-4 text-sm">Tracking ID: {order.trackingId}</p>
              )}
              {order.estimatedDelivery && (
                <p className="text-sm text-muted-foreground">
                  Estimated delivery: {order.estimatedDelivery}
                </p>
              )}
            </div>
          )}
          <p className="text-xs text-muted-foreground mt-3">
            Prefer email updates? Check your inbox for shipping and delivery
            notifications.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
            <Link
              to="/login"
              className="text-primary font-medium hover:underline"
            >
              Login to Dashboard
            </Link>
            <span className="text-muted-foreground">or</span>
            <Link to="/contact" className="text-primary font-medium hover:underline">
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
