import { AdminLayout } from "@/components/admin/AdminLayout";
import { computeAnalytics, type AnalyticsOrder } from "@/lib/analytics";
import { db } from "@/lib/firebase";
import { subscribeToAllOrders } from "@/lib/adminService";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  updateDoc,
} from "firebase/firestore";
import { useCallback, useEffect, useMemo, useState } from "react";

interface PendingReview {
  id: string;
  productId: string;
  userName: string;
  rating: number;
  content: string;
  photos: string[];
}
interface StockAlert {
  id: string;
  productName: string;
  contact: string;
}

const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-border/60 bg-card p-4">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  );
}

export default function AdminAnalyticsPage() {
  const [orders, setOrders] = useState<AnalyticsOrder[]>([]);
  const [days, setDays] = useState(30);
  const [pending, setPending] = useState<PendingReview[]>([]);
  const [alerts, setAlerts] = useState<StockAlert[]>([]);
  const [error, setError] = useState("");

  useEffect(
    () =>
      subscribeToAllOrders((list) =>
        setOrders(list as unknown as AnalyticsOrder[]),
      ),
    [],
  );

  const loadQueues = useCallback(async () => {
    try {
      const [rev, st] = await Promise.all([
        getDocs(query(collection(db, "product_reviews"), limit(200))),
        getDocs(query(collection(db, "stockAlerts"), orderBy("createdAt", "desc"), limit(100))),
      ]);
      setPending(
        rev.docs
          .filter((d) => d.data().status === "pending")
          .map((d) => {
            const x = d.data();
            return {
              id: d.id,
              productId: String(x.productId ?? ""),
              userName: String(x.userName ?? "Customer"),
              rating: Number(x.rating ?? 0),
              content: String(x.content ?? ""),
              photos: Array.isArray(x.photos) ? (x.photos as string[]) : [],
            };
          }),
      );
      setAlerts(
        st.docs.map((d) => ({
          id: d.id,
          productName: String(d.data().productName ?? ""),
          contact: String(d.data().contact ?? ""),
        })),
      );
      setError("");
    } catch {
      setError("Reviews / restock requests load nahi hue (rules deploy karein).");
    }
  }, []);

  useEffect(() => {
    void loadQueues();
  }, [loadQueues]);

  const stats = useMemo(() => computeAnalytics(orders, days), [orders, days]);
  const maxRevenue = Math.max(1, ...stats.byDay.map((d) => d.revenue));

  const moderate = async (id: string, status: "approved" | "rejected") => {
    await updateDoc(doc(db, "product_reviews", id), { status });
    setPending((p) => p.filter((r) => r.id !== id));
  };
  const removeAlert = async (id: string) => {
    await deleteDoc(doc(db, "stockAlerts", id));
    setAlerts((a) => a.filter((x) => x.id !== id));
  };

  return (
    <AdminLayout>
      <div className="p-4 sm:p-6 space-y-6" data-ocid="admin-analytics">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h1 className="text-2xl font-bold">Analytics</h1>
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
            aria-label="Date range"
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Stat label="Revenue" value={inr(stats.revenue)} />
          <Stat label="Orders" value={stats.orderCount} />
          <Stat label="Avg order" value={inr(stats.avgOrderValue)} />
          <Stat label="Cancelled" value={stats.byStatus.cancelled ?? 0} />
        </div>

        <div className="rounded-xl border border-border/60 bg-card p-4">
          <h2 className="font-semibold mb-3">Revenue by day</h2>
          <div className="flex items-end gap-0.5 h-40">
            {stats.byDay.map((d) => (
              <div
                key={d.date}
                title={`${d.date}: ${inr(d.revenue)} (${d.orders} orders)`}
                className="flex-1 rounded-t bg-[#F47B20]/80 min-h-[2px]"
                style={{ height: `${(d.revenue / maxRevenue) * 100}%` }}
              />
            ))}
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-border/60 bg-card p-4">
            <h2 className="font-semibold mb-3">Top products</h2>
            {stats.topProducts.length === 0 ? (
              <p className="text-sm text-muted-foreground">No sales in this range.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {stats.topProducts.map((p) => (
                  <li key={p.productId} className="flex justify-between gap-3">
                    <span className="truncate">{p.name}</span>
                    <span className="text-muted-foreground whitespace-nowrap">
                      {p.units} units · {inr(p.revenue)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="rounded-xl border border-border/60 bg-card p-4">
            <h2 className="font-semibold mb-3">Orders by status</h2>
            <ul className="space-y-1 text-sm">
              {Object.entries(stats.byStatus).map(([s, n]) => (
                <li key={s} className="flex justify-between capitalize">
                  <span>{s}</span>
                  <span>{n}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <div className="rounded-xl border border-border/60 bg-card p-4">
          <h2 className="font-semibold mb-3">Pending reviews ({pending.length})</h2>
          {pending.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nothing to moderate.</p>
          ) : (
            <div className="space-y-3">
              {pending.map((r) => (
                <div key={r.id} className="border border-border/60 rounded-lg p-3 text-sm">
                  <p className="font-medium">
                    {r.userName} · {"★".repeat(r.rating)}
                  </p>
                  <p className="text-muted-foreground my-1">{r.content}</p>
                  <div className="flex gap-2 mb-2">
                    {r.photos.map((src) => (
                      <a key={src} href={src} target="_blank" rel="noopener noreferrer">
                        <img src={src} alt="" className="w-16 h-16 object-cover rounded" />
                      </a>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => void moderate(r.id, "approved")} className="px-3 py-1 rounded bg-emerald-600 text-white">
                      Approve
                    </button>
                    <button type="button" onClick={() => void moderate(r.id, "rejected")} className="px-3 py-1 rounded bg-red-600 text-white">
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-border/60 bg-card p-4">
          <h2 className="font-semibold mb-3">Restock requests ({alerts.length})</h2>
          {alerts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No requests.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {alerts.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3">
                  <span className="truncate">
                    {a.productName} — {a.contact}
                  </span>
                  <button type="button" onClick={() => void removeAlert(a.id)} className="text-xs underline">
                    Done
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
