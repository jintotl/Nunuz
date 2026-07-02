import Link from "next/link";
import type { Product } from "@prisma/client";
import { ProductImage } from "@/components/product-image";
import { Price } from "@/components/price";
import { ageLabel } from "@/lib/utils";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/product/${product.slug}`}
      className="card-nz group block overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-deep"
    >
      <div className="relative">
        <ProductImage
          emoji={product.emoji}
          tint={product.tint}
          className="aspect-square w-full transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {product.isNew && (
            <span className="rounded-full bg-white/90 px-3 py-1 font-display text-xs font-bold text-lav-deep shadow-card">
              New
            </span>
          )}
          {product.isBestSeller && (
            <span className="rounded-full bg-white/90 px-3 py-1 font-display text-xs font-bold text-peach-deep shadow-card">
              ⭐ Bestseller
            </span>
          )}
        </div>
        {product.inStock === 0 && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/70">
            <span className="rounded-full bg-ink px-4 py-1.5 font-display text-sm font-bold text-white">
              Sold out
            </span>
          </div>
        )}
      </div>
      <div className="space-y-2 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">
          {ageLabel(product.ageGroup)}
        </p>
        <h3 className="line-clamp-2 font-display font-semibold leading-snug text-ink group-hover:text-sky-deep">
          {product.name}
        </h3>
        <Price pricePaise={product.pricePaise} mrpPaise={product.mrpPaise} />
      </div>
    </Link>
  );
}
