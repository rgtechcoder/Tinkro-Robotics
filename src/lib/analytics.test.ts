import { describe, expect, it } from "vitest";
import { computeAnalytics, orderStepIndex } from "./analytics";

const now = new Date("2026-05-10T12:00:00").getTime();
const day = 86400000;

describe("computeAnalytics", () => {
  const orders = [
    { total: 1000, status: "delivered", createdAt: new Date(now - day).toISOString(), items: [{ productId: "a", name: "A", price: 500, quantity: 2 }] },
    { total: 500, status: "placed", createdAt: new Date(now - 2 * day).toISOString(), items: [{ productId: "a", name: "A", price: 500, quantity: 1 }] },
    { total: 999, status: "cancelled", createdAt: new Date(now - day).toISOString() },
    { total: 700, status: "placed", createdAt: new Date(now - 40 * day).toISOString() },
    { total: 1, status: "placed", createdAt: "garbage" },
  ];
  const r = computeAnalytics(orders, 7, now);

  it("ignores cancelled, old and invalid orders in revenue", () => {
    expect(r.revenue).toBe(1500);
    expect(r.orderCount).toBe(2);
    expect(r.avgOrderValue).toBe(750);
    expect(r.byStatus.cancelled).toBe(1);
  });
  it("builds a full day series and top products", () => {
    expect(r.byDay).toHaveLength(7);
    expect(r.byDay.reduce((s, d) => s + d.revenue, 0)).toBe(1500);
    expect(r.topProducts[0]).toMatchObject({ productId: "a", units: 3, revenue: 1500 });
  });
  it("maps order steps", () => {
    expect(orderStepIndex("shipped")).toBe(2);
    expect(orderStepIndex("cancelled")).toBe(-1);
  });
});
