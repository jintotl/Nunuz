import "server-only";
import { prisma } from "@/lib/prisma";
import { fetchCashfreeOrder, fetchCashfreePayments, mapCfPaymentStatus } from "@/lib/cashfree";
import type { OrderStatus, PaymentStatus } from "@prisma/client";

export function generateOrderNumber(): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `NZ-${stamp}-${rand}`;
}

/**
 * Pulls the truth from Cashfree and syncs Payment + Order rows.
 * Safe to call repeatedly (return page, status polling, webhooks) — it is idempotent.
 */
export async function reconcileOrderPayment(orderNumber: string) {
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { payments: true },
  });
  if (!order) throw new Error(`Order ${orderNumber} not found`);
  if (order.paymentMethod === "COD") return order;

  const [cfOrder, cfPayments] = await Promise.all([
    fetchCashfreeOrder(orderNumber),
    fetchCashfreePayments(orderNumber),
  ]);

  // Upsert every payment attempt Cashfree reports
  for (const p of cfPayments) {
    const cfPaymentId = String(p.cf_payment_id ?? "");
    if (!cfPaymentId) continue;
    const status = mapCfPaymentStatus(p.payment_status) as PaymentStatus;
    const method =
      p.payment_method && typeof p.payment_method === "object"
        ? Object.keys(p.payment_method)[0]
        : undefined;

    await prisma.payment.upsert({
      where: { cfPaymentId },
      create: {
        orderId: order.id,
        cfPaymentId,
        amountPaise: Math.round(Number(p.payment_amount ?? 0) * 100),
        status,
        method,
        bankReference: p.bank_reference ?? undefined,
        failureReason: (p as { payment_message?: string }).payment_message ?? undefined,
        raw: JSON.parse(JSON.stringify(p)),
      },
      update: {
        status,
        method,
        bankReference: p.bank_reference ?? undefined,
        failureReason: (p as { payment_message?: string }).payment_message ?? undefined,
        raw: JSON.parse(JSON.stringify(p)),
      },
    });
  }

  // Derive order status. Never downgrade a refunded/confirmed order back to pending.
  let nextStatus: OrderStatus | null = null;
  const cfOrderStatus = (cfOrder.order_status ?? "").toUpperCase();
  const anySuccess = cfPayments.some((p) => mapCfPaymentStatus(p.payment_status) === "SUCCESS");

  if (order.status === "REFUNDED" || order.status === "PARTIALLY_REFUNDED") {
    nextStatus = null;
  } else if (anySuccess || cfOrderStatus === "PAID") {
    if (order.status === "PENDING" || order.status === "FAILED" || order.status === "USER_DROPPED") {
      nextStatus = "CONFIRMED";
    }
  } else if (cfPayments.length > 0 && order.status === "PENDING") {
    const latest = cfPayments[cfPayments.length - 1];
    const s = mapCfPaymentStatus(latest.payment_status);
    if (s === "FAILED") nextStatus = "FAILED";
    if (s === "USER_DROPPED") nextStatus = "USER_DROPPED";
    if (s === "CANCELLED") nextStatus = "CANCELLED";
  }

  if (nextStatus && nextStatus !== order.status) {
    await prisma.order.update({ where: { id: order.id }, data: { status: nextStatus } });
  }

  return prisma.order.findUniqueOrThrow({
    where: { orderNumber },
    include: { payments: true, items: true, refunds: true },
  });
}
