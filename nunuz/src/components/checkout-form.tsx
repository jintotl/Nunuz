"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { load } from "@cashfreepayments/cashfree-js";
import { useCart, cartSubtotal } from "@/store/cart";
import { formatINR, cn } from "@/lib/utils";
import { ProductImage } from "@/components/product-image";
import { Loader2, Banknote, CreditCard } from "lucide-react";

const FREE_SHIPPING_ABOVE = 99900;
const SHIPPING = 7900;

export function CheckoutForm() {
  const router = useRouter();
  const { items, clear } = useCart();
  const [method, setMethod] = useState<"CASHFREE" | "COD">("CASHFREE");
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    line: "",
    city: "",
    state: "",
    pincode: "",
    giftMessage: "",
    couponCode: "",
  });

  if (items.length === 0 && !busy) {
    return (
      <p className="py-16 text-center text-ink-soft">
        Your basket is empty — add something adorable first. 🧸
      </p>
    );
  }

  const subtotal = cartSubtotal(items);
  const shipping = subtotal >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING;

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            size: i.size,
            color: i.color,
          })),
          paymentMethod: method,
          customer: { name: form.name, email: form.email, phone: form.phone },
          address: { line: form.line, city: form.city, state: form.state, pincode: form.pincode },
          giftMessage: form.giftMessage || undefined,
          couponCode: form.couponCode || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Checkout failed");

      if (data.cod) {
        clear();
        router.push(`/order/${data.orderNumber}`);
        return;
      }

      // ── Cashfree hosted checkout: redirect to the PCI-compliant payment page.
      // Only the short-lived payment_session_id ever reaches the browser.
      const cashfree = await load({
        mode: process.env.NEXT_PUBLIC_CASHFREE_ENV === "production" ? "production" : "sandbox",
      });
      clear();
      await cashfree.checkout({
        paymentSessionId: data.paymentSessionId,
        redirectTarget: "_self", // returns to /order/{orderNumber} after payment
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={placeOrder} className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="space-y-8">
        <section className="card-nz space-y-4 p-6">
          <h2 className="font-display text-xl font-bold">Who&apos;s it for? 💌</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-nz" htmlFor="name">Full name</label>
              <input id="name" required minLength={2} className="input-nz" value={form.name} onChange={set("name")} placeholder="Priya Sharma" />
            </div>
            <div>
              <label className="label-nz" htmlFor="phone">Mobile number</label>
              <input id="phone" required pattern="[6-9][0-9]{9}" inputMode="numeric" className="input-nz" value={form.phone} onChange={set("phone")} placeholder="10-digit mobile" />
            </div>
            <div className="sm:col-span-2">
              <label className="label-nz" htmlFor="email">Email</label>
              <input id="email" type="email" required className="input-nz" value={form.email} onChange={set("email")} placeholder="you@example.com" />
            </div>
          </div>
        </section>

        <section className="card-nz space-y-4 p-6">
          <h2 className="font-display text-xl font-bold">Where should it fly? 🏠</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label-nz" htmlFor="line">Address</label>
              <input id="line" required minLength={5} className="input-nz" value={form.line} onChange={set("line")} placeholder="House, street, landmark" />
            </div>
            <div>
              <label className="label-nz" htmlFor="city">City</label>
              <input id="city" required className="input-nz" value={form.city} onChange={set("city")} />
            </div>
            <div>
              <label className="label-nz" htmlFor="state">State</label>
              <input id="state" required className="input-nz" value={form.state} onChange={set("state")} />
            </div>
            <div>
              <label className="label-nz" htmlFor="pincode">Pincode</label>
              <input id="pincode" required pattern="[0-9]{6}" inputMode="numeric" className="input-nz" value={form.pincode} onChange={set("pincode")} />
            </div>
            <div>
              <label className="label-nz" htmlFor="coupon">Coupon (optional)</label>
              <input id="coupon" className="input-nz uppercase" value={form.couponCode} onChange={set("couponCode")} placeholder="WELCOME10" />
            </div>
            <div className="sm:col-span-2">
              <label className="label-nz" htmlFor="gift">Gift message (optional)</label>
              <textarea id="gift" maxLength={300} rows={2} className="input-nz" value={form.giftMessage} onChange={set("giftMessage")} placeholder="Welcome to the world, little one! 🎁" />
            </div>
          </div>
        </section>

        <section className="card-nz space-y-4 p-6">
          <h2 className="font-display text-xl font-bold">How would you like to pay?</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setMethod("CASHFREE")}
              aria-pressed={method === "CASHFREE"}
              className={cn(
                "flex items-center gap-3 rounded-3xl border-2 p-4 text-left transition-colors",
                method === "CASHFREE" ? "border-sky-deep bg-sky-soft/60" : "border-ink/10 bg-white hover:border-sky"
              )}
            >
              <CreditCard className="h-6 w-6 shrink-0 text-sky-deep" aria-hidden />
              <span>
                <span className="block font-display font-bold">Pay online</span>
                <span className="block text-xs text-ink-soft">UPI, cards, net banking, wallets — via Cashfree</span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => setMethod("COD")}
              aria-pressed={method === "COD"}
              className={cn(
                "flex items-center gap-3 rounded-3xl border-2 p-4 text-left transition-colors",
                method === "COD" ? "border-mint-deep bg-mint-soft/60" : "border-ink/10 bg-white hover:border-mint"
              )}
            >
              <Banknote className="h-6 w-6 shrink-0 text-mint-deep" aria-hidden />
              <span>
                <span className="block font-display font-bold">Cash on delivery</span>
                <span className="block text-xs text-ink-soft">Pay when your parcel arrives</span>
              </span>
            </button>
          </div>
        </section>
      </div>

      <aside className="card-nz h-fit space-y-4 p-6" aria-label="Order summary">
        <h2 className="font-display text-xl font-bold">Your basket</h2>
        <ul className="max-h-64 space-y-3 overflow-y-auto pr-1">
          {items.map((i) => (
            <li key={`${i.productId}-${i.size}-${i.color}`} className="flex items-center gap-3 text-sm">
              <ProductImage emoji={i.emoji} tint={i.tint} className="h-12 w-12 shrink-0 rounded-2xl" size="text-xl" />
              <span className="flex-1">
                <span className="block font-semibold leading-tight">{i.name}</span>
                <span className="text-xs text-ink-faint">× {i.quantity}</span>
              </span>
              <span className="font-display font-bold">{formatINR(i.pricePaise * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="space-y-2 border-t border-ink/10 pt-3 text-sm">
          <div className="flex justify-between"><dt className="text-ink-soft">Subtotal</dt><dd className="font-semibold">{formatINR(subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-ink-soft">Shipping</dt><dd className="font-semibold">{shipping === 0 ? "Free" : formatINR(shipping)}</dd></div>
          {form.couponCode && <p className="text-xs text-ink-faint">Coupon is applied at the next step if valid.</p>}
          <div className="flex justify-between font-display text-base font-bold"><dt>Total</dt><dd>{formatINR(subtotal + shipping)}</dd></div>
        </dl>
        <button type="submit" disabled={busy} className="btn-gradient w-full disabled:opacity-60">
          {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : null}
          {busy ? "Taking you to payment…" : method === "COD" ? "Place order" : "Pay securely"}
        </button>
        <p className="text-center text-xs text-ink-faint">
          Payments are processed on Cashfree&apos;s secure page. Your card details never touch our servers.
        </p>
      </aside>
    </form>
  );
}
