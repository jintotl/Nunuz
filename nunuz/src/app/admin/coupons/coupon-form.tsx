"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Loader2, PlusCircle } from "lucide-react";

export function AdminCouponForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({
    code: "", percentOff: "10", minOrderRupees: "", expiresAt: "", active: true,
  });

  const set = (k: keyof typeof f) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setF(p => ({ ...p, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: f.code.toUpperCase(),
          percentOff: parseInt(f.percentOff, 10),
          minOrderPaise: f.minOrderRupees ? Math.round(parseFloat(f.minOrderRupees) * 100) : 0,
          expiresAt: f.expiresAt ? new Date(f.expiresAt).toISOString() : undefined,
          active: f.active,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed");
      toast.success(`Coupon ${data.code} created!`);
      setF({ code:"", percentOff:"10", minOrderRupees:"", expiresAt:"", active:true });
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-wrap items-end gap-4">
      <div className="min-w-36">
        <label className="label-nz text-xs" htmlFor="c-code">Code *</label>
        <input id="c-code" required className="input-nz text-sm py-2 uppercase" placeholder="SAVE20" value={f.code} onChange={set("code")} />
      </div>
      <div className="w-28">
        <label className="label-nz text-xs" htmlFor="c-pct">% off *</label>
        <input id="c-pct" required type="number" min="1" max="100" className="input-nz text-sm py-2" value={f.percentOff} onChange={set("percentOff")} />
      </div>
      <div className="w-36">
        <label className="label-nz text-xs" htmlFor="c-min">Min order ₹</label>
        <input id="c-min" type="number" min="0" step="0.01" className="input-nz text-sm py-2" placeholder="499" value={f.minOrderRupees} onChange={set("minOrderRupees")} />
      </div>
      <div>
        <label className="label-nz text-xs" htmlFor="c-exp">Expires (optional)</label>
        <input id="c-exp" type="datetime-local" className="input-nz text-sm py-2" value={f.expiresAt} onChange={set("expiresAt")} />
      </div>
      <button type="submit" disabled={busy} className="btn-sky disabled:opacity-60">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlusCircle className="h-4 w-4" />}
        {busy ? "Creating…" : "Create"}
      </button>
    </form>
  );
}
