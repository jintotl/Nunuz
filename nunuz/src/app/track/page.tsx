"use client";

import { useState } from "react";
import { Loader2, Search } from "lucide-react";
import { formatINR } from "@/lib/utils";
import { ProductImage } from "@/components/product-image";

type TrackResult = {
  orderNumber: string;
  status: string;
  totalPaise: number;
  paymentMethod: string;
  customerName: string;
  city: string;
  createdAt: string;
  items: { name: string; emoji: string; quantity: number; unitPaise: number }[];
  payments: { status: string; method: string | null; createdAt: string }[];
  refunds: { amountPaise: number; status: string }[];
};

const STATUS_LABELS: Record<string, { label: string; emoji: string; tint: string }> = {
  PENDING:             { label: "Payment pending",     emoji: "⏳", tint: "bg-sun-soft" },
  CONFIRMED:           { label: "Confirmed",           emoji: "✅", tint: "bg-mint-soft" },
  FAILED:              { label: "Payment failed",      emoji: "❌", tint: "bg-blush-soft" },
  CANCELLED:           { label: "Cancelled",           emoji: "🚫", tint: "bg-blush-soft" },
  USER_DROPPED:        { label: "Payment not completed",emoji: "🙈", tint: "bg-peach-soft" },
  REFUNDED:            { label: "Refunded",            emoji: "💸", tint: "bg-lav-soft" },
  PARTIALLY_REFUNDED:  { label: "Partially refunded",  emoji: "💸", tint: "bg-lav-soft" },
  SHIPPED:             { label: "Shipped 🚚",          emoji: "🚚", tint: "bg-sky-soft" },
  DELIVERED:           { label: "Delivered",           emoji: "🏡", tint: "bg-mint-soft" },
};

export default function TrackPage() {
  const [num, setNum] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<TrackResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function lookup(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber: num.trim().toUpperCase(), email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  const ui = result ? (STATUS_LABELS[result.status] ?? STATUS_LABELS.PENDING) : null;

  return (
    <div className="container-nz max-w-2xl py-12">
      <header className="mb-8 text-center">
        <p className="eyebrow">Where&apos;s my parcel?</p>
        <h1 className="font-display text-4xl font-extrabold">Track your order 📦</h1>
        <p className="mt-2 text-ink-soft">Enter your order number (starts with NZ-) and the email you used at checkout.</p>
      </header>

      <form onSubmit={lookup} className="card-nz space-y-4 p-6">
        <div>
          <label className="label-nz" htmlFor="track-num">Order number</label>
          <input
            id="track-num"
            required
            className="input-nz uppercase placeholder:normal-case"
            placeholder="NZ-XXXXX-XXXXX"
            value={num}
            onChange={e => setNum(e.target.value)}
          />
        </div>
        <div>
          <label className="label-nz" htmlFor="track-email">Email address</label>
          <input
            id="track-email"
            type="email"
            required
            className="input-nz"
            placeholder="you@example.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
        </div>
        <button type="submit" disabled={busy} className="btn-gradient w-full disabled:opacity-60">
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Search className="h-5 w-5" />}
          {busy ? "Looking…" : "Track order"}
        </button>
      </form>

      {error && (
        <div className="mt-4 rounded-2xl bg-blush-soft px-5 py-4 text-center text-sm font-semibold text-ink">
          {error}
        </div>
      )}

      {result && ui && (
        <div className="mt-6 space-y-4">
          <div className={`card-nz p-6 text-center ${ui.tint}`}>
            <p className="text-5xl">{ui.emoji}</p>
            <h2 className="mt-2 font-display text-2xl font-bold">{ui.label}</h2>
            <p className="mt-1 text-sm text-ink-faint">Order {result.orderNumber}</p>
            <p className="text-xs text-ink-faint">
              Placed {new Date(result.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
            </p>
          </div>

          <div className="card-nz p-5">
            <h3 className="mb-3 font-display font-bold">Items</h3>
            <ul className="space-y-2">
              {result.items.map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-sm">
                  <ProductImage emoji={item.emoji} tint="mint" className="h-10 w-10 shrink-0 rounded-xl" size="text-lg" />
                  <span className="flex-1">{item.name} × {item.quantity}</span>
                  <span className="font-display font-bold">{formatINR(item.unitPaise * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 border-t border-ink/10 pt-3 text-right font-display font-bold">
              Total: {formatINR(result.totalPaise)}
            </p>
          </div>

          {result.payments.length > 0 && (
            <div className="card-nz p-5 text-sm">
              <h3 className="mb-2 font-display font-bold">Payment history</h3>
              <ul className="space-y-1.5 text-ink-soft">
                {result.payments.map((p, i) => (
                  <li key={i} className="flex items-center justify-between">
                    <span>{p.method ?? result.paymentMethod} · {p.status}</span>
                    <span className="text-xs text-ink-faint">
                      {new Date(p.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {result.refunds.length > 0 && (
            <div className="card-nz bg-lav-soft/60 p-5 text-sm">
              <h3 className="mb-2 font-display font-bold">Refunds</h3>
              {result.refunds.map((r, i) => (
                <p key={i} className="text-ink-soft">{formatINR(r.amountPaise)} — {r.status}</p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
