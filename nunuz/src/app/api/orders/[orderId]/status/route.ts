import { NextResponse } from "next/server";
import { reconcileOrderPayment } from "@/lib/orders";

export async function GET(_req: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  try {
    const order = await reconcileOrderPayment(orderId);
    return NextResponse.json({
      orderNumber: order.orderNumber,
      status: order.status,
      totalPaise: order.totalPaise,
      payments: order.payments.map((p) => ({
        cfPaymentId: p.cfPaymentId,
        status: p.status,
        method: p.method,
      })),
    });
  } catch {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }
}
