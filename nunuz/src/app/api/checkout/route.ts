import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createCashfreeOrder } from "@/lib/cashfree";
import { generateOrderNumber } from "@/lib/orders";

const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(20),
        size: z.string().optional(),
        color: z.string().optional(),
      })
    )
    .min(1)
    .max(50),
  paymentMethod: z.enum(["CASHFREE", "COD"]),
  customer: z.object({
    name: z.string().min(2).max(80),
    email: z.string().email(),
    phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  }),
  address: z.object({
    line: z.string().min(5).max(200),
    city: z.string().min(2).max(60),
    state: z.string().min(2).max(60),
    pincode: z.string().regex(/^\d{6}$/, "Enter a valid 6-digit pincode"),
  }),
  giftMessage: z.string().max(300).optional(),
  couponCode: z.string().max(30).optional(),
});

const FREE_SHIPPING_ABOVE_PAISE = 99900; // ₹999
const SHIPPING_PAISE = 7900; // ₹79

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid request" },
        { status: 400 }
      );
    }
    const input = parsed.data;

    // ── Re-price everything from the database. Client prices are never trusted.
    const ids = [...new Set(input.items.map((i) => i.productId))];
    const products = await prisma.product.findMany({ where: { id: { in: ids } } });
    const byId = new Map(products.map((p) => [p.id, p]));

    let subtotalPaise = 0;
    const orderItems: {
      productId: string;
      name: string;
      emoji: string;
      size?: string;
      color?: string;
      unitPaise: number;
      quantity: number;
    }[] = [];

    for (const line of input.items) {
      const product = byId.get(line.productId);
      if (!product) {
        return NextResponse.json({ error: "A product in your cart no longer exists." }, { status: 400 });
      }
      if (product.inStock < line.quantity) {
        return NextResponse.json(
          { error: `Only ${product.inStock} left of "${product.name}".` },
          { status: 409 }
        );
      }
      subtotalPaise += product.pricePaise * line.quantity;
      orderItems.push({
        productId: product.id,
        name: product.name,
        emoji: product.emoji,
        size: line.size,
        color: line.color,
        unitPaise: product.pricePaise,
        quantity: line.quantity,
      });
    }

    // ── Coupon (optional)
    let discountPaise = 0;
    let couponCode: string | undefined;
    if (input.couponCode) {
      const coupon = await prisma.coupon.findUnique({ where: { code: input.couponCode.toUpperCase() } });
      const valid =
        coupon &&
        coupon.active &&
        (!coupon.expiresAt || coupon.expiresAt > new Date()) &&
        subtotalPaise >= coupon.minOrderPaise;
      if (!valid) {
        return NextResponse.json({ error: "That coupon code isn't valid for this order." }, { status: 400 });
      }
      discountPaise = Math.floor((subtotalPaise * coupon.percentOff) / 100);
      couponCode = coupon.code;
    }

    const shippingPaise = subtotalPaise - discountPaise >= FREE_SHIPPING_ABOVE_PAISE ? 0 : SHIPPING_PAISE;
    const totalPaise = subtotalPaise - discountPaise + shippingPaise;
    const orderNumber = generateOrderNumber();

    // ── Create the order atomically and decrement stock
    const order = await prisma.$transaction(async (tx) => {
      for (const line of input.items) {
        const updated = await tx.product.updateMany({
          where: { id: line.productId, inStock: { gte: line.quantity } },
          data: { inStock: { decrement: line.quantity } },
        });
        if (updated.count === 0) throw new Error("STOCK_CONFLICT");
      }
      return tx.order.create({
        data: {
          orderNumber,
          paymentMethod: input.paymentMethod,
          status: input.paymentMethod === "COD" ? "CONFIRMED" : "PENDING",
          customerName: input.customer.name,
          customerEmail: input.customer.email,
          customerPhone: input.customer.phone,
          addressLine: input.address.line,
          city: input.address.city,
          state: input.address.state,
          pincode: input.address.pincode,
          giftMessage: input.giftMessage,
          couponCode,
          subtotalPaise,
          discountPaise,
          shippingPaise,
          totalPaise,
          items: { create: orderItems },
        },
      });
    });

    // ── COD: done, no gateway involved
    if (input.paymentMethod === "COD") {
      return NextResponse.json({ orderNumber: order.orderNumber, cod: true });
    }

    // ── Online: create a Cashfree order + payment session
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    const cfOrder = await createCashfreeOrder({
      orderNumber: order.orderNumber,
      amountPaise: totalPaise,
      customer: {
        id: input.customer.email.replace(/[^a-zA-Z0-9]/g, "_").slice(0, 40),
        name: input.customer.name,
        email: input.customer.email,
        phone: input.customer.phone,
      },
      returnUrl: `${appUrl}/order/${order.orderNumber}`,
      notifyUrl: appUrl.startsWith("https") ? `${appUrl}/api/webhooks/cashfree` : undefined,
    });

    await prisma.payment.create({
      data: {
        orderId: order.id,
        cfOrderId: cfOrder.cf_order_id ? String(cfOrder.cf_order_id) : undefined,
        paymentSessionId: cfOrder.payment_session_id,
        amountPaise: totalPaise,
        status: "PENDING",
      },
    });

    return NextResponse.json({
      orderNumber: order.orderNumber,
      paymentSessionId: cfOrder.payment_session_id,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "STOCK_CONFLICT") {
      return NextResponse.json(
        { error: "Someone grabbed the last one just now — please review your cart." },
        { status: 409 }
      );
    }
    console.error("[checkout] error:", err);
    return NextResponse.json(
      { error: "We couldn't start the payment. Please try again." },
      { status: 500 }
    );
  }
}
