"use client";

import Link from "next/link";
import { Trash2 } from "lucide-react";
import { useCart, lineKey, cartSubtotal } from "@/store/cart";
import { ProductImage } from "@/components/product-image";
import { formatINR } from "@/lib/utils";
import { useEffect, useState } from "react";

const FREE_SHIPPING_ABOVE = 99900;
const SHIPPING = 7900;

export function CartView() {
  const { items, remove, setQuantity } = useCart();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <p className="py-20 text-center text-ink-faint">Loading your basket…</p>;

  if (items.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-6xl" aria-hidden>🧺</p>
        <h2 className="mt-4 font-display text-2xl font-bold">Your basket is empty</h2>
        <p className="mt-2 text-ink-soft">Tiny clothes are waiting to be picked!</p>
        <Link href="/shop" className="btn-sky mt-6">Start shopping</Link>
      </div>
    );
  }

  const subtotal = cartSubtotal(items);
  const shipping = subtotal >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING;
  const toFree = FREE_SHIPPING_ABOVE - subtotal;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <ul className="space-y-4">
        {items.map((item) => {
          const key = lineKey(item);
          return (
            <li key={key} className="card-nz flex gap-4 p-4">
              <ProductImage emoji={item.emoji} tint={item.tint} className="h-24 w-24 shrink-0 rounded-3xl" size="text-4xl" />
              <div className="flex flex-1 flex-col justify-between gap-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link href={`/product/${item.slug}`} className="font-display font-semibold text-ink hover:text-sky-deep">
                      {item.name}
                    </Link>
                    <p className="text-xs text-ink-faint">
                      {[item.size, item.color].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <button
                    onClick={() => remove(key)}
                    className="rounded-full p-2 text-ink-faint hover:bg-blush-soft hover:text-blush-deep"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center rounded-full border border-ink/10 bg-white text-sm">
                    <button className="px-3 py-1.5 font-bold text-ink-soft" onClick={() => setQuantity(key, item.quantity - 1)} aria-label="Decrease">−</button>
                    <span className="min-w-6 text-center font-display font-bold">{item.quantity}</span>
                    <button className="px-3 py-1.5 font-bold text-ink-soft" onClick={() => setQuantity(key, item.quantity + 1)} aria-label="Increase">+</button>
                  </div>
                  <p className="font-display font-bold">{formatINR(item.pricePaise * item.quantity)}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <aside className="card-nz h-fit space-y-4 p-6" aria-label="Order summary">
        <h2 className="font-display text-xl font-bold">Summary</h2>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between"><dt className="text-ink-soft">Subtotal</dt><dd className="font-semibold">{formatINR(subtotal)}</dd></div>
          <div className="flex justify-between">
            <dt className="text-ink-soft">Shipping</dt>
            <dd className="font-semibold">{shipping === 0 ? <span className="text-mint-deep">Free 🎉</span> : formatINR(shipping)}</dd>
          </div>
          <div className="flex justify-between border-t border-ink/10 pt-3 font-display text-base font-bold">
            <dt>Total</dt><dd>{formatINR(subtotal + shipping)}</dd>
          </div>
        </dl>
        {toFree > 0 && (
          <p className="rounded-2xl bg-sun-soft px-4 py-3 text-xs font-semibold text-ink-soft">
            Add {formatINR(toFree)} more for free shipping 🚚
          </p>
        )}
        <Link href="/checkout" className="btn-gradient w-full">Checkout →</Link>
        <p className="text-center text-xs text-ink-faint">UPI · Cards · Net Banking · Wallets · COD</p>
      </aside>
    </div>
  );
}
