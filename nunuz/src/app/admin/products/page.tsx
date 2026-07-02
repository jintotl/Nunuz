import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { formatINR, discountPercent } from "@/lib/utils";
import { AdminAddProductForm } from "./add-product-form";

export const metadata: Metadata = { title: "Products" };
export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const [products, categories] = await Promise.all([
    prisma.product.findMany({ orderBy: { createdAt: "desc" }, include: { category: { select: { name: true } } } }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-ink">Products</h1>
          <p className="text-sm text-ink-faint">{products.length} listings</p>
        </div>
      </div>

      {/* Add product */}
      <div className="rounded-3xl bg-white p-6 shadow-card">
        <h2 className="mb-4 font-display text-xl font-bold">Add product</h2>
        <AdminAddProductForm categories={categories.map(c => ({ id: c.id, name: c.name }))} />
      </div>

      {/* Products table */}
      <div className="overflow-x-auto rounded-3xl bg-white shadow-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink/10">
              {["","Name","Category","Age","Price","MRP","Discount","Stock","Flags"].map(h => (
                <th key={h} className="px-4 py-3 text-left font-semibold text-ink-faint whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b border-ink/5 last:border-0 hover:bg-sun-soft/20 transition-colors">
                <td className="px-4 py-2.5 text-2xl">{p.emoji}</td>
                <td className="px-4 py-2.5">
                  <p className="font-semibold whitespace-nowrap">{p.name}</p>
                  <p className="text-xs text-ink-faint">{p.slug}</p>
                </td>
                <td className="px-4 py-2.5 text-ink-soft">{p.category.name}</td>
                <td className="px-4 py-2.5 text-ink-soft whitespace-nowrap">{p.ageGroup}</td>
                <td className="px-4 py-2.5 font-display font-bold whitespace-nowrap">{formatINR(p.pricePaise)}</td>
                <td className="px-4 py-2.5 text-ink-faint line-through whitespace-nowrap">{formatINR(p.mrpPaise)}</td>
                <td className="px-4 py-2.5">
                  {discountPercent(p.mrpPaise, p.pricePaise) > 0 && (
                    <span className="rounded-full bg-mint-soft px-2 py-0.5 text-xs font-bold text-mint-deep">
                      {discountPercent(p.mrpPaise, p.pricePaise)}% off
                    </span>
                  )}
                </td>
                <td className="px-4 py-2.5">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${p.inStock > 0 ? "bg-mint-soft text-mint-deep" : "bg-blush-soft text-blush-deep"}`}>
                    {p.inStock}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-xs space-x-1">
                  {p.isBestSeller && <span className="rounded bg-sun-soft px-1.5 py-0.5 text-ink font-semibold">⭐ Best</span>}
                  {p.isNew && <span className="rounded bg-lav-soft px-1.5 py-0.5 text-lav-deep font-semibold">New</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
