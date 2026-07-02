"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";
import { formatINR } from "@/lib/utils";

export function AdminRefundForm({
  orderNumber,
  maxPaise,
}: {
  orderNumber: string;
  maxPaise: number;
}) {
  const router = useRouter();
  const [amountRupees, setAmountRupees] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const amountPaise = amountRupees ? Math.round(parseFloat(amountRupees) * 100) : undefined;
      if (amountPaise !== undefined && (isNaN(amountPaise) || amountPaise <= 0)) {
        toast.error("Enter a valid amount in rupees.");
        return;
      }
      if (amountPaise !== undefined && amountPaise > maxPaise) {
        toast.error(`Maximum refundable amount is ${formatINR(maxPaise)}.`);
        return;
      }
      const res = await fetch(`/api/admin/orders/${orderNumber}/refund`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Cookie is sent automatically (sameSite: lax) — no Bearer needed
        body: JSON.stringify({ amountPaise, reason: reason || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Refund failed");
      toast.success(`Refund of ${formatINR(data.amountPaise)} submitted successfully.`);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-wrap items-end gap-4">
      <div className="flex-1 min-w-48">
        <label className="label-nz" htmlFor="refund-amount">
          Amount in ₹ <span className="font-normal text-ink-faint">(leave blank for full {formatINR(maxPaise)})</span>
        </label>
        <input
          id="refund-amount"
          type="number"
          min="1"
          step="0.01"
          max={(maxPaise / 100).toFixed(2)}
          className="input-nz"
          placeholder={(maxPaise / 100).toFixed(2)}
          value={amountRupees}
          onChange={(e) => setAmountRupees(e.target.value)}
        />
      </div>
      <div className="flex-1 min-w-48">
        <label className="label-nz" htmlFor="refund-reason">Reason (optional)</label>
        <input
          id="refund-reason"
          className="input-nz"
          placeholder="Damaged item, customer request…"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
      </div>
      <button type="submit" disabled={busy} className="btn-sky disabled:opacity-60">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {busy ? "Processing…" : "Issue refund"}
      </button>
    </form>
  );
}
