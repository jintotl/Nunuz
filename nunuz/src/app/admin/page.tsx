import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { formatINR } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

const STATUS_COLORS: Record<string, string> = {
  CONFIRMED:          "bg-mint-soft text-mint-deep",
  PENDING:            "bg-sun-soft text-ink",
  FAILED:             "bg-blush-soft text-blush-deep",
  CANCELLED:          "bg-blush-soft text-blush-deep",
  USER_DROPPED:       "bg-peach-soft text-peach-deep",
  REFUNDED:           "bg-lav-soft text-lav-deep",
  PARTIALLY_REFUNDED: "bg-lav-soft text-lav-deep",
  SHIPPED:            "bg-sky-soft text-sky-deep",
  DELIVERED:          "bg-mint-soft text-mint-deep",
};

export default async function AdminDashboardPage() {
  const [
    totalOrders,
    revenueAgg,
    pendingCount,
    confirmedCount,
    failedCount,
    refundedCount,
    recentOrders,
    topProducts,
    totalProducts,
    totalCoupons,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.order.aggregate({
      _sum: { totalPaise: true },
      where: { status: { in: ["CONFIRMED", "SHIPPED", "DELIVERED"] } },
    }),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.order.count({ where: { status: { in: ["CONFIRMED", "SHIPPED", "DELIVERED"] } } }),
    prisma.order.count({ where: { status: "FAILED" } }),
    prisma.order.count({ where: { status: { in: ["REFUNDED", "PARTIALLY_REFUNDED"] } } }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      select: { orderNumber: true, status: true, totalPaise: true, customerName: true, createdAt: true, paymentMethod: true },
    }),
    prisma.orderItem.groupBy({
      by: ["name"],
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 5,
    }),
    prisma.product.count(),
    prisma.coupon.count({ where: { active: true } }),
  ]);

  const totalRevenuePaise = revenueAgg._sum.totalPaise ?? 0;

  const cards = [
    { label: "Total revenue", value: formatINR(totalRevenuePaise), emoji: "💰", tint: "bg-mint-soft" },
    { label: "Total orders", value: String(totalOrders), emoji: "📦", tint: "bg-sky-soft" },
    { label: "Confirmed", value: String(confirmedCount), emoji: "✅", tint: "bg-sun-soft" },
    { label: "Pending payment", value: String(pendingCount), emoji: "⏳", tint: "bg-peach-soft" },
    { label: "Failed payments", value: String(failedCount), emoji: "❌", tint: "bg-blush-soft" },
    { label: "Refunds issued", value: String(refundedCount), emoji: "💸", tint: "bg-lav-soft" },
    { label: "Active products", value: String(totalProducts), emoji: "🏷️", tint: "bg-sky-soft" },
    { label: "Active coupons", value: String(totalCoupons), emoji: "🎟️", tint: "bg-mint-soft" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-ink">Dashboard</h1>
        <p className="text-sm text-ink-faint mt-0.5">NuNuz admin overview</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className={`rounded-3xl p-5 ${c.tint} space-y-1`}>
            <p className="text-2xl">{c.emoji}</p>
            <p className="font-display text-2xl font-extrabold text-ink">{c.value}</p>
            <p className="text-xs font-semibold text-ink-soft">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        {/* Recent orders */}
        <div className="rounded-3xl bg-white p-6 shadow-card">
          <h2 className="mb-4 font-display text-xl font-bold">Recent orders</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-ink/10">
                  <th className="pb-2 text-left font-semibold text-ink-faint">Order</th>
                  <th className="pb-2 text-left font-semibold text-ink-faint">Customer</th>
                  <th className="pb-2 text-left font-semibold text-ink-faint">Status</th>
                  <th className="pb-2 text-right font-semibold text-ink-faint">Total</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((o) => (
                  <tr key={o.orderNumber} className="border-b border-ink/5 last:border-0">
                    <td className="py-2.5">
                      <a href={`/admin/orders/${o.orderNumber}`} className="font-display font-semibold text-sky-deep hover:underline">
                        {o.orderNumber}
                      </a>
                    </td>
                    <td className="py-2.5 text-ink-soft">{o.customerName}</td>
                    <td className="py-2.5">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${STATUS_COLORS[o.status] ?? "bg-gray-100 text-gray-600"}`}>
                        {o.status}
                      </span>
                    </td>
                    <td className="py-2.5 text-right font-display font-bold">{formatINR(o.totalPaise)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <a href="/admin/orders" className="mt-4 block text-center text-sm font-semibold text-sky-deep hover:underline">
            View all orders →
          </a>
        </div>

        {/* Top sellers */}
        <div className="rounded-3xl bg-white p-6 shadow-card">
          <h2 className="mb-4 font-display text-xl font-bold">Top sellers</h2>
          <ul className="space-y-3">
            {topProducts.map((p, i) => (
              <li key={p.name} className="flex items-center gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sun-soft font-display text-xs font-bold">
                  {i + 1}
                </span>
                <span className="flex-1 truncate text-sm font-semibold text-ink">{p.name}</span>
                <span className="rounded-full bg-mint-soft px-2.5 py-0.5 text-xs font-bold text-mint-deep">
                  {p._sum.quantity ?? 0} sold
                </span>
              </li>
            ))}
            {topProducts.length === 0 && (
              <p className="text-sm text-ink-faint">No sales yet — seed some products and place a test order.</p>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
