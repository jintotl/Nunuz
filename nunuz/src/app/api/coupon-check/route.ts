import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const { code, subtotalPaise } = await req.json().catch(() => ({}));
  if (!code || typeof subtotalPaise !== "number")
    return NextResponse.json({ error: "code and subtotalPaise are required" }, { status: 400 });

  const coupon = await prisma.coupon.findUnique({ where: { code: String(code).toUpperCase() } });
  if (!coupon || !coupon.active || (coupon.expiresAt && coupon.expiresAt < new Date()))
    return NextResponse.json({ valid: false, error: "Invalid or expired coupon." });
  if (subtotalPaise < coupon.minOrderPaise)
    return NextResponse.json({
      valid: false,
      error: `Minimum order ₹${(coupon.minOrderPaise / 100).toFixed(0)} required for this coupon.`,
    });

  const discountPaise = Math.floor((subtotalPaise * coupon.percentOff) / 100);
  return NextResponse.json({ valid: true, percentOff: coupon.percentOff, discountPaise });
}
