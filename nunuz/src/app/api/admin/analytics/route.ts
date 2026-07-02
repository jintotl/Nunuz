import { NextResponse } from "next/server";
import { adminGuardResponse } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const guard = adminGuardResponse(req);
  if (guard) return guard;

  const [
    totalOrders,
    totalRevenuePaise,
    pendingOrders,
    confirmedOrders,
    failedOrders,
    refundedOrders,
    recentOrders,
    topProducts,
    statusBreakdown,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.order.aggregate({ _sum: { totalPaise: true }, where: { status: { in: ["CONFIRMED","SHIPPED","DELIVERED"] } } }),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.order.count({ where: { status: { in: ["CONFIRMED","SHIPPED","DELIVERED"] } } }),
    prisma.order.count({ where: { status: "FAILED" } }),
    prisma.order.count({ where: { status: { in: ["REFUNDED","PARTIALLY_REFUNDED"] } } }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      select: { orderNumber: true, status: true, totalPaise: true, customerName: true, createdAt: true },
    }),
    prisma.orderItem.groupBy({
      by: ["name"],
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 5,
    }),
    prisma.order.groupBy({
      by: ["status"],
      _count: { status: true },
    }),
  ]);

  return NextResponse.json({
    totalOrders,
    totalRevenuePaise: totalRevenuePaise._sum.totalPaise ?? 0,
    pendingOrders,
    confirmedOrders,
    failedOrders,
    refundedOrders,
    recentOrders,
    topProducts: topProducts.map((p) => ({ name: p.name, sold: p._sum.quantity ?? 0 })),
    statusBreakdown: statusBreakdown.map((s) => ({ status: s.status, count: s._count.status })),
  });
}
