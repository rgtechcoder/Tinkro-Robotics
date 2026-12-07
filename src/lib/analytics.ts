export interface AnalyticsOrder {
  total: number;
  status: string;
  createdAt: unknown;
  items?: { productId: string; name: string; price: number; quantity: number }[];
}

export function toMillis(value: unknown): number | null {
  if (!value) return null;
  if (typeof value === "object" && value !== null && "toMillis" in value) {
    const fn = (value as { toMillis: () => number }).toMillis;
    if (typeof fn === "function") return fn.call(value);
  }
  const ms = new Date(value as string | number).getTime();
  return Number.isNaN(ms) ? null : ms;
}

function dayKey(ms: number): string {
  const d = new Date(ms);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export interface Analytics {
  revenue: number;
  orderCount: number;
  avgOrderValue: number;
  byDay: { date: string; revenue: number; orders: number }[];
  byStatus: Record<string, number>;
  topProducts: { productId: string; name: string; units: number; revenue: number }[];
}

/** Cancelled orders are excluded from revenue; `days` is the trailing window ending at `now`. */
export function computeAnalytics(orders: AnalyticsOrder[], days: number, now = Date.now()): Analytics {
  const from = now - days * 86400000;
  const inRange = orders.filter((o) => {
    const t = toMillis(o.createdAt);
    return t !== null && t >= from && t <= now;
  });

  const byStatus: Record<string, number> = {};
  const dayMap = new Map<string, { revenue: number; orders: number }>();
  for (let i = days - 1; i >= 0; i--) dayMap.set(dayKey(now - i * 86400000), { revenue: 0, orders: 0 });
  const products = new Map<string, { productId: string; name: string; units: number; revenue: number }>();

  let revenue = 0;
  let orderCount = 0;
  for (const o of inRange) {
    byStatus[o.status] = (byStatus[o.status] ?? 0) + 1;
    if (o.status === "cancelled") continue;
    const total = Number(o.total) || 0;
    revenue += total;
    orderCount += 1;
    const bucket = dayMap.get(dayKey(toMillis(o.createdAt) as number));
    if (bucket) {
      bucket.revenue += total;
      bucket.orders += 1;
    }
    for (const it of o.items ?? []) {
      const row = products.get(it.productId) ?? { productId: it.productId, name: it.name, units: 0, revenue: 0 };
      row.units += Number(it.quantity) || 0;
      row.revenue += (Number(it.price) || 0) * (Number(it.quantity) || 0);
      products.set(it.productId, row);
    }
  }

  return {
    revenue,
    orderCount,
    avgOrderValue: orderCount ? Math.round(revenue / orderCount) : 0,
    byDay: [...dayMap.entries()].map(([date, v]) => ({ date, ...v })),
    byStatus,
    topProducts: [...products.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5),
  };
}

export const ORDER_STEPS = ["placed", "processing", "shipped", "delivered"] as const;

/** Index of the active step, or -1 for cancelled/unknown statuses. */
export function orderStepIndex(status: string): number {
  return ORDER_STEPS.indexOf(status as (typeof ORDER_STEPS)[number]);
}
