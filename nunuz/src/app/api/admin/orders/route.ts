import { NextResponse } from "next/server";
import { adminGuardResponse } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export async function GET(req: Request) {
  const guard = adminGuardResponse(req);
  if (guard) return guard;

  const url = new URL(req.url);
  const status  = url.searchParams.get("status") ?? undefined;
  const search  = url.searchParams.get("q") ?? "";
  const page    = Math.max(1, Number(url.searchParams.get("page") || 1));
  const perPage = 20;

  const where: Prisma.OrderWhereInput = {};
  if (status) where.status = status as Prisma.EnumOrderStatusFilter;
  if (search) {
    where.OR = [
      { orderNumber: { contains: search, mode: "insensitive" } },
      { customerEmail: { contains: search, mode: "insensitive" } },
      { customerName:  { contains: search, mode: "insensitive" } },
    ];
  }

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
      include: { _count: { select: { items: true } }, payments: { select: { status: true, method: true } } },
    }),
    prisma.order.count({ where }),
  ]);

  return NextResponse.json({ orders, total, pages: Math.ceil(total / perPage), page });
}
