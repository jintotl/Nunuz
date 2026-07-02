import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { adminGuardResponse } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { createCashfreeRefund } from "@/lib/cashfree";

const schema = z.object({
  amountPaise: z.number().int().positive().optional(),
  reason: z.string().max(200).optional(),
});

export async function POST(req: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const guard = adminGuardResponse(req);
  if (guard) return guard;

  const { orderId } = await params;
  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid body" }, { status: 400 });

  const order = await prisma.order.findUnique({
    where: { orderNumber: orderId },
    include: { refunds: true },
  });
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  if (order.paymentMethod === "COD") return NextResponse.json({ error: "COD orders are refunded manually." }, { status: 400 });
  if (!["CONFIRMED","SHIPPED","DELIVERED","PARTIALLY_REFUNDED"].includes(order.status))
    return NextResponse.json({ error: `Cannot refund an order in ${order.status} state.` }, { status: 400 });

  const alreadyRefunded = order.refunds
    .filter(r => r.status !== "FAILED" && r.status !== "CANCELLED")
    .reduce((s, r) => s + r.amountPaise, 0);
  const refundable = order.totalPaise - alreadyRefunded;
  const amount = parsed.data.amountPaise ?? refundable;
  if (amount <= 0 || amount > refundable)
    return NextResponse.json({ error: `Max refundable: ₹${(refundable / 100).toFixed(2)}` }, { status: 400 });

  const cfRefundId = `RF-${order.orderNumber}-${Date.now().toString(36).toUpperCase()}`;
  const refund = await prisma.refund.create({
    data: { orderId: order.id, cfRefundId, amountPaise: amount, reason: parsed.data.reason, status: "PENDING" },
  });

  try {
    const cfData = await createCashfreeRefund({ orderNumber: order.orderNumber, refundId: cfRefundId, amountPaise: amount, note: parsed.data.reason });
    const partial = amount < refundable;
    await prisma.$transaction([
      prisma.refund.update({ where: { id: refund.id }, data: { status: "SUCCESS", raw: JSON.parse(JSON.stringify(cfData)) } }),
      prisma.order.update({ where: { id: order.id }, data: { status: partial ? "PARTIALLY_REFUNDED" : "REFUNDED" } }),
    ]);
    return NextResponse.json({ ok: true, refundId: cfRefundId, amountPaise: amount, partial });
  } catch (err) {
    await prisma.refund.update({ where: { id: refund.id }, data: { status: "FAILED" } });
    console.error("[admin/refund]", err);
    return NextResponse.json({ error: "Refund failed at gateway." }, { status: 502 });
  }
}
