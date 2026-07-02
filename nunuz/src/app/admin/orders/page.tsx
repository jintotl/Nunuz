import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { formatINR } from "@/lib/utils";
import { Search } from "lucide-react";

export const metadata: Metadata = { title: "Orders" };
export const dynamic = "force-dynamic";

const STATUSES = ["PENDING","CONFIRMED","FAILED","CANCELLED","USER_DROPPED","REFUNDED","PARTIALLY_REFUNDED","SHIPPED","DELIVERED"];
const STATUS_COLORS: Record<string, string> = {
  CONFIRMED:          "bg-mint-soft text-mint-deep",
  PENDING:            "bg-sun-soft text-ink",
  FAILED:             "bg-blush-soft text-blush-deep",
  CANCELLED:          "bg-blush-soft text-blush-deep",
  USER_DROPPED:       "bg-peach-soft text-peach-deep",
  REFUNDED:           "bg-lav-soft text-lav-deep",
  PARTIALLY_REFUNDED: "bg-lav-soft text-lav-deep",
  SHIPPED:            "bg-sky-soft text-sky-deep",
  DELIVERED:          "bg-mint-soft text-mint-deep",
};

type SP = { status?: string; q?: string; page?: string };
const PER_PAGE = 20;

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);

  const where: Prisma.OrderWhereInput = {};
  if (sp.status) where.status = sp.status as Prisma.EnumOrderStatusFilter;
  if (sp.q) {
    where.OR = [
      { orderNumber:    { contains: sp.q, mode: "insensitive" } },
      { customerEmail:  { contains: sp.q, mode: "insensitive" } },
      { customerName:   { contains: sp.q, mode: "insensitive" } },
    ];
  }

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      include: { _count: { select: { items: true } } },
    }),
    prisma.order.count({ where }),
  ]);

  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const qs = (patch: SP) => {
    const p = new URLSearchParams();
    const n = { ...sp, ...patch };
    for (const [k, v] of Object.entries(n)) if (v) p.set(k, String(v));
    return `/admin/orders?${p.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-ink">Orders</h1>
          <p className="text-sm text-ink-faint">{total} total</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <form action="/admin/orders" className="flex items-center gap-2">
          {sp.status && <input type="hidden" name="status" value={sp.status} />}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
            <input
              name="q"
              defaultValue={sp.q}
              placeholder="Search order / name / email…"
              className="input-nz pl-9 py-2 text-sm w-64"
            />
          </div>
          <button type="submit" className="btn-sky py-2 px-4 text-sm">Search</button>
        </form>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/orders" className={`rounded-full border-2 px-3 py-1.5 text-xs font-semibold transition-colors ${!sp.status ? "border-ink bg-ink text-white" : "border-ink/10 bg-white text-ink-soft hover:border-ink"}`}>
            All
          </Link>
          {STATUSES.map((s) => (
            <Link key={s} href={qs({ status: s, page: undefined })}
              className={`rounded-full border-2 px-3 py-1.5 text-xs font-semibold transition-colors ${sp.status === s ? "border-ink bg-ink text-white" : "border-ink/10 bg-white text-ink-soft hover:border-ink"}`}>
              {s}
            </Link>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-3xl bg-white shadow-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink/10">
              {["Order #","Customer","Items","Status","Payment","Total","Date","Action"].map(h => (
                <th key={h} className="px-4 py-3 text-left font-semibold text-ink-faint">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 && (
              <tr><td colSpan={8} className="px-4 py-10 text-center text-ink-faint">No orders found.</td></tr>
            )}
            {orders.map((o) => (
              <tr key={o.id} className="border-b border-ink/5 last:border-0 hover:bg-sun-soft/30 transition-colors">
                <td className="px-4 py-3 font-display font-semibold text-sky-deep whitespace-nowrap">{o.orderNumber}</td>
                <td className="px-4 py-3">
                  <p className="font-semibold">{o.customerName}</p>
                  <p className="text-xs text-ink-faint">{o.customerEmail}</p>
                </td>
                <td className="px-4 py-3 text-ink-soft">{o._count.items}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${STATUS_COLORS[o.status] ?? "bg-gray-100"}`}>
                    {o.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-ink-soft">{o.paymentMethod}</td>
                <td className="px-4 py-3 font-display font-bold whitespace-nowrap">{formatINR(o.totalPaise)}</td>
                <td className="px-4 py-3 text-xs text-ink-faint whitespace-nowrap">
                  {new Date(o.createdAt).toLocaleDateString("en-IN")}
                </td>
                <td className="px-4 py-3">
                  <Link href={`/admin/orders/${o.orderNumber}`}
                    className="rounded-xl bg-sky-soft px-3 py-1.5 text-xs font-semibold text-sky-deep hover:bg-sky transition-colors">
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pages > 1 && (
        <nav className="flex justify-center gap-2">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <Link key={n} href={qs({ page: String(n) })}
              className={`rounded-full border-2 px-4 py-1.5 text-sm font-semibold transition-colors ${page === n ? "border-ink bg-ink text-white" : "border-ink/10 bg-white text-ink-soft hover:border-ink"}`}>
              {n}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
