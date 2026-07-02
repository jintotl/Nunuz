"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { load } from "@cashfreepayments/cashfree-js";
import { Loader2, RotateCcw } from "lucide-react";

export function RetryPayment({ paymentSessionId }: { paymentSessionId: string }) {
  const [busy, setBusy] = useState(false);

  async function retry() {
    setBusy(true);
    try {
      const cashfree = await load({
        mode: process.env.NEXT_PUBLIC_CASHFREE_ENV === "production" ? "production" : "sandbox",
      });
      await cashfree.checkout({ paymentSessionId, redirectTarget: "_self" });
    } catch {
      toast.error("Couldn't reopen the payment page. Please try again.");
      setBusy(false);
    }
  }

  return (
    <button onClick={retry} disabled={busy} className="btn-sky disabled:opacity-60">
      {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : <RotateCcw className="h-5 w-5" aria-hidden />}
      Retry payment
    </button>
  );
}
