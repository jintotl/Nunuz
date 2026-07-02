import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { reconcileOrderPayment } from "@/lib/orders";
import { formatINR } from "@/lib/utils";
import { ProductImage } from "@/components/product-image";
import { RetryPayment } from "@/components/retry-payment";

export const metadata: Metadata = { title: "Order status" };
export const dynamic = "force-dynamic"; // always verify fresh with Cashfree

const STATUS_UI: Record<string, { emoji: string; title: string; note: string; tint: string }> = {
  CONFIRMED: { emoji: "🎉", title: "Order confirmed!", note: "A little parcel of joy is being packed.", tint: "bg-mint-soft" },
  PENDING: { emoji: "⏳", title: "Payment pending", note: "We're waiting for the bank's confirmation. This page refreshes the status each time you open it.", tint: "bg-sun-soft" },
  FAILED: { emoji: "😿", title: "Payment failed", note: "No money was captured. You can safely try again.", tint: "bg-blush-soft" },
  USER_DROPPED: { emoji: "🙈", title: "Payment not completed", note: "Looks like the payment window was closed. Pick up right where you left off.", tint: "bg-peach-soft" },
  CANCELLED: { emoji: "🚫", title: "Payment cancelled", note: "This attempt was cancelled. You can retry below.", tint: "bg-blush-soft" },
  REFUNDED: { emoji: "💸", title: "Order refunded", note: "Your money is on its way back (5–7 business days).", tint: "bg-lav-soft" },
  PARTIALLY_REFUNDED: { emoji: "💸", title: "Partially refunded", note: "Part of this order has been refunded.", tint: "bg-lav-soft" },
  SHIPPED: { emoji: "🚚", title: "On its way!", note: "Your parcel is travelling to you.", tint: "bg-sky-soft" },
  DELIVERED: { emoji: "🏡", title: "Delivered", note: "We hope it brings big smiles!", tint: "bg-mint-soft" },
};

export default async function OrderPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;

  // Server-side verification against Cashfree — never trusts the redirect alone.
  let order;
  try {
    order = await reconcileOrderPayment(orderId);
  } catch {
    order = null;
  }
  if (!order) {
    order = await prisma.order
      .findUnique({ where: { orderNumber: orderId }, include: { items: true, payments: true, refunds: true } })
      .catch(() => null);
  }
  if (!order) notFound();

  const ui = STATUS_UI[order.status] ?? STATUS_UI.PENDING;
  const retriable = ["PENDING", "FAILED", "USER_DROPPED", "CANCELLED"].includes(order.status) && order.paymentMethod === "CASHFREE";
  const sessionId = retriable ? order.payments.find((p) => p.paymentSessionId)?.paymentSessionId : null;

  return (
    <div className="container-nz max-w-3xl py-12">
      <div className={`card-nz p-8 text-center ${ui.tint}`}>
        <p className="text-6xl" aria-hidden>{ui.emoji}</p>
        <h1 className="mt-3 font-display text-3xl font-extrabold">{ui.title}</h1>
        <p className="mt-2 text-ink-soft">{ui.note}</p>
        <p className="mt-4 font-display text-sm font-bold text-ink-faint">Order {order.orderNumber}</p>
        {order.paymentMethod === "COD" && order.status === "CONFIRMED" && (
          <p className="mt-2 text-sm text-ink-soft">Keep {formatINR(order.totalPaise)} ready — pay when it arrives.</p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {sessionId && <RetryPayment paymentSessionId={sessionId} />}
          <Link href="/shop" className="btn-ghost">Continue shopping</Link>
        </div>
      </div>

      <section className="card-nz mt-6 p-6">
        <h2 className="mb-4 font-display text-xl font-bold">What&apos;s inside</h2>
        <ul className="space-y-3">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-center gap-3 text-sm">
              <ProductImage emoji={item.emoji} tint="mint" className="h-12 w-12 shrink-0 rounded-2xl" size="text-xl" />
              <span className="flex-1">
                <span className="block font-semibold">{item.name}</span>
                <span className="text-xs text-ink-faint">
                  {[item.size, item.color].filter(Boolean).join(" · ")} × {item.quantity}
                </span>
              </span>
              <span className="font-display font-bold">{formatINR(item.unitPaise * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1.5 border-t border-ink/10 pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-ink-soft">Subtotal</dt><dd>{formatINR(order.subtotalPaise)}</dd></div>
          {order.discountPaise > 0 && (
            <div className="flex justify-between text-mint-deep"><dt>Coupon {order.couponCode}</dt><dd>−{formatINR(order.discountPaise)}</dd></div>
          )}
          <div className="flex justify-between"><dt className="text-ink-soft">Shipping</dt><dd>{order.shippingPaise === 0 ? "Free" : formatINR(order.shippingPaise)}</dd></div>
          <div className="flex justify-between font-display text-base font-bold"><dt>Total</dt><dd>{formatINR(order.totalPaise)}</dd></div>
        </dl>
      </section>

      <section className="card-nz mt-6 p-6 text-sm">
        <h2 className="mb-3 font-display text-xl font-bold">Delivery details</h2>
        <p className="font-semibold">{order.customerName}</p>
        <p className="text-ink-soft">{order.addressLine}, {order.city}, {order.state} — {order.pincode}</p>
        <p className="text-ink-soft">{order.customerPhone} · {order.customerEmail}</p>
        {order.giftMessage && (
          <p className="mt-3 rounded-2xl bg-sun-soft px-4 py-3 text-ink-soft">🎁 &ldquo;{order.giftMessage}&rdquo;</p>
        )}
      </section>
    </div>
  );
}
