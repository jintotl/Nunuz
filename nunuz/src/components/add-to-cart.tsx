"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/store/cart";
import { cn } from "@/lib/utils";

type Props = {
  product: {
    id: string;
    slug: string;
    name: string;
    emoji: string;
    tint: string;
    pricePaise: number;
    sizes: string[];
    colors: string[];
    inStock: number;
  };
};

export function AddToCart({ product }: Props) {
  const add = useCart((s) => s.add);
  const [size, setSize] = useState<string | undefined>(product.sizes[0]);
  const [color, setColor] = useState<string | undefined>(product.colors[0]);
  const [quantity, setQuantity] = useState(1);
  const out = product.inStock === 0;

  function handleAdd() {
    add({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      emoji: product.emoji,
      tint: product.tint,
      pricePaise: product.pricePaise,
      size,
      color,
      quantity,
    });
    toast.success(`${product.name} is in your basket! 🧺`);
  }

  return (
    <div className="space-y-5">
      {product.sizes.length > 0 && (
        <fieldset>
          <legend className="label-nz">Size</legend>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSize(s)}
                aria-pressed={size === s}
                className={cn(
                  "rounded-full border-2 px-4 py-2 font-display text-sm font-semibold transition-colors",
                  size === s
                    ? "border-sky-deep bg-sky-soft text-sky-deep"
                    : "border-ink/10 bg-white text-ink-soft hover:border-sky"
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {product.colors.length > 0 && (
        <fieldset>
          <legend className="label-nz">Color</legend>
          <div className="flex flex-wrap gap-2">
            {product.colors.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                aria-pressed={color === c}
                className={cn(
                  "rounded-full border-2 px-4 py-2 font-display text-sm font-semibold transition-colors",
                  color === c
                    ? "border-blush-deep bg-blush-soft text-blush-deep"
                    : "border-ink/10 bg-white text-ink-soft hover:border-blush"
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center rounded-full border-2 border-ink/10 bg-white" role="group" aria-label="Quantity">
          <button
            type="button"
            className="px-4 py-2.5 font-display text-lg font-bold text-ink-soft hover:text-ink"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            aria-label="Decrease quantity"
          >
            −
          </button>
          <span className="min-w-8 text-center font-display font-bold" aria-live="polite">{quantity}</span>
          <button
            type="button"
            className="px-4 py-2.5 font-display text-lg font-bold text-ink-soft hover:text-ink"
            onClick={() => setQuantity((q) => Math.min(product.inStock, q + 1))}
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>

        <button type="button" onClick={handleAdd} disabled={out} className="btn-gradient disabled:opacity-50">
          <ShoppingBag className="h-5 w-5" aria-hidden />
          {out ? "Sold out" : "Add to basket"}
        </button>
      </div>

      {product.inStock > 0 && product.inStock <= 5 && (
        <p className="text-sm font-semibold text-peach-deep">Only {product.inStock} left — little hands move fast!</p>
      )}
    </div>
  );
}
