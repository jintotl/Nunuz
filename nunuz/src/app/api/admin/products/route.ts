import { NextResponse } from "next/server";
import { z } from "zod";
import { adminGuardResponse } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

const productSchema = z.object({
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/, "Slug: lowercase letters, numbers and hyphens only"),
  name: z.string().min(2).max(120),
  description: z.string().min(10).max(1000),
  pricePaise: z.number().int().positive(),
  mrpPaise: z.number().int().positive(),
  emoji: z.string().default("🧸"),
  tint: z.enum(["sky","mint","blush","sun","lav","peach"]).default("mint"),
  ageGroup: z.enum(["0-3m","3-6m","6-12m","1-1.5y","1.5-2y","2-3y"]),
  gender: z.enum(["girls","boys","unisex"]).default("unisex"),
  sizes: z.array(z.string()).default([]),
  colors: z.array(z.string()).default([]),
  material: z.string().optional(),
  inStock: z.number().int().min(0).default(0),
  isBestSeller: z.boolean().default(false),
  isNew: z.boolean().default(false),
  categoryId: z.string().min(1),
});

// GET /api/admin/products
export async function GET(req: Request) {
  const guard = adminGuardResponse(req);
  if (guard) return guard;
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    include: { category: { select: { name: true } } },
  });
  return NextResponse.json(products);
}

// POST /api/admin/products
export async function POST(req: Request) {
  const guard = adminGuardResponse(req);
  if (guard) return guard;
  const parsed = productSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid" }, { status: 400 });
  try {
    const product = await prisma.product.create({ data: parsed.data });
    return NextResponse.json(product, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Slug already exists" }, { status: 409 });
  }
}
