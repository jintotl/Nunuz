import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { reconcileOrderPayment } from "@/lib/orders";

export async function POST(req: Request) {
  const { orderNumber, email } = await req.json().catch(() => ({}));
  if (!orderNumber || !email) return NextResponse.json({ error: "Order number and email are required." }, { status: 400 });

  let order = await prisma.order.findFirst({
    where: {
      orderNumber: String(orderNumber).trim().toUpperCase(),
      customerEmail: String(email).trim().toLowerCase(),
    },
    include: {
      items: true,
      payments: { select: { status: true, method: true, createdAt: true } },
      refunds: { select: { amountPaise: true, status: true } },
    },
  });
  if (!order) return NextResponse.json({ error: "No order found with those details." }, { status: 404 });

  if (order.status === "PENDING" && order.paymentMethod === "CASHFREE") {
    try { order = await reconcileOrderPayment(order.orderNumber) as typeof order; } catch { /* ignore */ }
  }

  return NextResponse.json({
    orderNumber: order.orderNumber,
    status: order.status,
    totalPaise: order.totalPaise,
    paymentMethod: order.paymentMethod,
    customerName: order.customerName,
    city: order.city,
    createdAt: order.createdAt,
    items: order.items.map(i => ({ name: i.name, emoji: i.emoji, quantity: i.quantity, unitPaise: i.unitPaise })),
    payments: order.payments,
    refunds: order.refunds,
  });
}
