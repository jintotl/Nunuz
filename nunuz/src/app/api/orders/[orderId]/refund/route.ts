import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { createCashfreeRefund } from "@/lib/cashfree";

const refundSchema = z.object({
  amountPaise: z.number().int().positive().optional(), // omit for full refund
  reason: z.string().max(200).optional(),
});

function authorized(req: Request): boolean {
  const key = process.env.ADMIN_API_KEY;
  if (!key) return false;
  const header = req.headers.get("authorization") ?? "";
  const provided = header.replace(/^Bearer\s+/i, "");
  if (provided.length !== key.length) return false;
  return crypto.timingSafeEqual(Buffer.from(provided), Buffer.from(key));
}

export async function POST(req: Request, { params }: { params: Promise<{ orderId: string }> }) {
  if (!authorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { orderId } = await params;
  const parsed = refundSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid refund request" }, { status: 400 });
  }

  const order = await prisma.order.findUnique({
    where: { orderNumber: orderId },
    include: { refunds: true },
  });
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  if (order.paymentMethod === "COD") {
    return NextResponse.json({ error: "COD orders are refunded manually." }, { status: 400 });
  }
  if (!["CONFIRMED", "SHIPPED", "DELIVERED", "PARTIALLY_REFUNDED"].includes(order.status)) {
    return NextResponse.json({ error: `Cannot refund an order in ${order.status} state.` }, { status: 400 });
  }

  const alreadyRefunded = order.refunds
    .filter((r) => r.status !== "FAILED" && r.status !== "CANCELLED")
    .reduce((sum, r) => sum + r.amountPaise, 0);
  const refundable = order.totalPaise - alreadyRefunded;
  const amountPaise = parsed.data.amountPaise ?? refundable;

  if (amountPaise <= 0 || amountPaise > refundable) {
    return NextResponse.json(
      { error: `Refundable amount is ${(refundable / 100).toFixed(2)} INR.` },
      { status: 400 }
    );
  }

  const cfRefundId = `RF-${order.orderNumber}-${Date.now().toString(36).toUpperCase()}`;

  const refund = await prisma.refund.create({
    data: { orderId: order.id, cfRefundId, amountPaise, reason: parsed.data.reason, status: "PENDING" },
  });

  try {
    const cfRefund = await createCashfreeRefund({
      orderNumber: order.orderNumber,
      refundId: cfRefundId,
      amountPaise,
      note: parsed.data.reason,
    });

    const partial = amountPaise < refundable;
    await prisma.$transaction([
      prisma.refund.update({
        where: { id: refund.id },
        data: {
          status: "SUCCESS",
          raw: JSON.parse(JSON.stringify(cfRefund)),
        },
      }),
      prisma.order.update({
        where: { id: order.id },
        data: { status: partial ? "PARTIALLY_REFUNDED" : "REFUNDED" },
      }),
    ]);

    return NextResponse.json({ ok: true, refundId: cfRefundId, amountPaise, partial });
  } catch (err) {
    await prisma.refund.update({ where: { id: refund.id }, data: { status: "FAILED" } });
    console.error("[refund] error:", err);
    return NextResponse.json({ error: "Refund failed at the gateway." }, { status: 502 });
  }
}
