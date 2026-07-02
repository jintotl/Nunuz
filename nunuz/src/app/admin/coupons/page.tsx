import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { formatINR } from "@/lib/utils";
import { AdminCouponForm } from "./coupon-form";

export const metadata: Metadata = { title: "Coupons" };
export const dynamic = "force-dynamic";

export default async function AdminCouponsPage() {
  const coupons = await prisma.coupon.findMany({ orderBy: { code: "asc" } });

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-ink">Coupons</h1>
        <p className="text-sm text-ink-faint">{coupons.length} total</p>
      </div>

      {/* Create */}
      <div className="rounded-3xl bg-white p-6 shadow-card">
        <h2 className="mb-4 font-display text-xl font-bold">Create coupon</h2>
        <AdminCouponForm />
      </div>

      {/* List */}
      <div className="overflow-x-auto rounded-3xl bg-white shadow-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink/10">
              {["Code","Discount","Min order","Status","Expires","Delete"].map(h => (
                <th key={h} className="px-4 py-3 text-left font-semibold text-ink-faint">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {coupons.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-10 text-center text-ink-faint">No coupons yet.</td></tr>
            )}
            {coupons.map((c) => {
              const expired = c.expiresAt && c.expiresAt < new Date();
              return (
                <tr key={c.id} className="border-b border-ink/5 last:border-0">
                  <td className="px-4 py-3 font-display font-bold tracking-wider">{c.code}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-mint-soft px-2.5 py-0.5 text-xs font-bold text-mint-deep">
                      {c.percentOff}% off
                    </span>
                  </td>
                  <td className="px-4 py-3 text-ink-soft">{c.minOrderPaise > 0 ? formatINR(c.minOrderPaise) : "—"}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${c.active && !expired ? "bg-mint-soft text-mint-deep" : "bg-blush-soft text-blush-deep"}`}>
                      {!c.active ? "Disabled" : expired ? "Expired" : "Active"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-ink-faint">
                    {c.expiresAt ? new Date(c.expiresAt).toLocaleDateString("en-IN") : "No expiry"}
                  </td>
                  <td className="px-4 py-3">
                    <AdminDeleteCoupon code={c.code} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminDeleteCoupon({ code }: { code: string }) {
  // Server action for a simpler DX — no extra API call needed from a server component
  async function deleteCoupon(formData: FormData) {
    "use server";
    const { prisma: db } = await import("@/lib/prisma");
    await db.coupon.deleteMany({ where: { code: String(formData.get("code")) } });
    const { revalidatePath } = await import("next/cache");
    revalidatePath("/admin/coupons");
  }

  return (
    <form action={deleteCoupon}>
      <input type="hidden" name="code" value={code} />
      <button type="submit" className="rounded-xl bg-blush-soft px-3 py-1.5 text-xs font-semibold text-blush-deep hover:bg-blush transition-colors">
        Delete
      </button>
    </form>
  );
}
