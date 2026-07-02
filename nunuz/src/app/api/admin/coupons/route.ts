import { NextResponse } from "next/server";
import { z } from "zod";
import { adminGuardResponse } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  code: z.string().min(3).max(30).toUpperCase(),
  percentOff: z.number().int().min(1).max(100),
  minOrderPaise: z.number().int().min(0).default(0),
  active: z.boolean().default(true),
  expiresAt: z.string().datetime().optional(),
});

export async function GET(req: Request) {
  const guard = adminGuardResponse(req);
  if (guard) return guard;
  return NextResponse.json(await prisma.coupon.findMany({ orderBy: { code: "asc" } }));
}

export async function POST(req: Request) {
  const guard = adminGuardResponse(req);
  if (guard) return guard;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid" }, { status: 400 });
  try {
    const coupon = await prisma.coupon.create({
      data: { ...parsed.data, expiresAt: parsed.data.expiresAt ? new Date(parsed.data.expiresAt) : null },
    });
    return NextResponse.json(coupon, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Coupon code already exists" }, { status: 409 });
  }
}

export async function DELETE(req: Request) {
  const guard = adminGuardResponse(req);
  if (guard) return guard;
  const { code } = await req.json().catch(() => ({}));
  if (!code) return NextResponse.json({ error: "code required" }, { status: 400 });
  await prisma.coupon.deleteMany({ where: { code: String(code).toUpperCase() } });
  return NextResponse.json({ ok: true });
}
