import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatINR } from "@/lib/utils";
import { AdminRefundForm } from "./refund-form";

export const metadata: Metadata = { title: "Order detail" };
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

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  const order = await prisma.order.findUnique({
    where: { orderNumber: orderId },
    include: { items: true, payments: true, refunds: true },
  });
  if (!order) notFound();

  const refundable =
    order.totalPaise -
    order.refunds
      .filter((r) => r.status !== "FAILED" && r.status !== "CANCELLED")
      .reduce((s, r) => s + r.amountPaise, 0);

  const canRefund =
    order.paymentMethod === "CASHFREE" &&
    ["CONFIRMED", "SHIPPED", "DELIVERED", "PARTIALLY_REFUNDED"].includes(order.status) &&
    refundable > 0;

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <a href="/admin/orders" className="text-sm font-semibold text-sky-deep hover:underline">← All orders</a>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-ink">{order.orderNumber}</h1>
          <p className="text-sm text-ink-faint">
            {new Date(order.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
          </p>
        </div>
        <span className={`rounded-full px-4 py-1.5 text-sm font-bold ${STATUS_COLORS[order.status] ?? "bg-gray-100"}`}>
          {order.status}
        </span>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Customer */}
        <div className="rounded-3xl bg-white p-5 shadow-card text-sm space-y-1">
          <h2 className="mb-2 font-display font-bold text-ink">Customer</h2>
          <p className="font-semibold">{order.customerName}</p>
          <p className="text-ink-faint">{order.customerEmail}</p>
          <p className="text-ink-faint">{order.customerPhone}</p>
        </div>
        {/* Address */}
        <div className="rounded-3xl bg-white p-5 shadow-card text-sm space-y-1">
          <h2 className="mb-2 font-display font-bold text-ink">Shipping address</h2>
          <p>{order.addressLine}</p>
          <p className="text-ink-faint">{order.city}, {order.state} — {order.pincode}</p>
          {order.giftMessage && (
            <p className="mt-2 rounded-xl bg-sun-soft px-3 py-2 text-ink-soft">🎁 {order.giftMessage}</p>
          )}
        </div>
      </div>

      {/* Items */}
      <div className="rounded-3xl bg-white p-5 shadow-card">
        <h2 className="mb-3 font-display font-bold text-ink">Items</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink/10">
              {["Product","Size","Color","Qty","Unit","Subtotal"].map(h => (
                <th key={h} className="pb-2 text-left font-semibold text-ink-faint">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {order.items.map((i) => (
              <tr key={i.id} className="border-b border-ink/5 last:border-0">
                <td className="py-2 font-semibold">{i.emoji} {i.name}</td>
                <td className="py-2 text-ink-faint">{i.size ?? "—"}</td>
                <td className="py-2 text-ink-faint">{i.color ?? "—"}</td>
                <td className="py-2">{i.quantity}</td>
                <td className="py-2">{formatINR(i.unitPaise)}</td>
                <td className="py-2 font-display font-bold">{formatINR(i.unitPaise * i.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="mt-4 space-y-1 border-t border-ink/10 pt-3 text-sm">
          <div className="flex justify-between"><dt className="text-ink-faint">Subtotal</dt><dd>{formatINR(order.subtotalPaise)}</dd></div>
          {order.discountPaise > 0 && (
            <div className="flex justify-between text-mint-deep"><dt>Coupon {order.couponCode}</dt><dd>−{formatINR(order.discountPaise)}</dd></div>
          )}
          <div className="flex justify-between"><dt className="text-ink-faint">Shipping</dt><dd>{order.shippingPaise === 0 ? "Free" : formatINR(order.shippingPaise)}</dd></div>
          <div className="flex justify-between font-display font-bold text-base border-t border-ink/10 pt-2 mt-2">
            <dt>Total</dt><dd>{formatINR(order.totalPaise)}</dd>
          </div>
        </dl>
      </div>

      {/* Payment history */}
      <div className="rounded-3xl bg-white p-5 shadow-card">
        <h2 className="mb-3 font-display font-bold text-ink">Payment history</h2>
        {order.payments.length === 0 ? (
          <p className="text-sm text-ink-faint">No payment attempts recorded.</p>
        ) : (
          <ul className="space-y-2">
            {order.payments.map((p) => (
              <li key={p.id} className="flex items-center gap-3 rounded-2xl bg-gray-50 px-4 py-3 text-sm">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  p.status === "SUCCESS" ? "bg-mint-soft text-mint-deep" :
                  p.status === "FAILED" ? "bg-blush-soft text-blush-deep" :
                  "bg-sun-soft text-ink"
                }`}>{p.status}</span>
                <span className="flex-1 text-ink-soft">
                  {p.method ?? "—"} · {formatINR(p.amountPaise)}
                  {p.cfPaymentId && <span className="ml-2 text-xs text-ink-faint">ID: {p.cfPaymentId}</span>}
                </span>
                <span className="text-xs text-ink-faint">
                  {new Date(p.createdAt).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Refund history */}
      {order.refunds.length > 0 && (
        <div className="rounded-3xl bg-lav-soft/50 p-5 shadow-card">
          <h2 className="mb-3 font-display font-bold text-ink">Refunds</h2>
          <ul className="space-y-2">
            {order.refunds.map((r) => (
              <li key={r.id} className="flex items-center gap-3 text-sm">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  r.status === "SUCCESS" ? "bg-mint-soft text-mint-deep" : "bg-blush-soft text-blush-deep"
                }`}>{r.status}</span>
                <span className="flex-1">{formatINR(r.amountPaise)}</span>
                <span className="text-xs text-ink-faint">{r.cfRefundId}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Issue refund */}
      {canRefund && (
        <div className="rounded-3xl bg-white p-5 shadow-card">
          <h2 className="mb-3 font-display font-bold text-ink">Issue refund</h2>
          <p className="mb-4 text-sm text-ink-soft">
            Refundable amount: <span className="font-bold">{formatINR(refundable)}</span>. Leave blank to refund the full remaining amount.
          </p>
          <AdminRefundForm orderNumber={order.orderNumber} maxPaise={refundable} />
        </div>
      )}
    </div>
  );
}
