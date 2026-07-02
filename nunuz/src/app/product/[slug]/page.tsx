import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductImage } from "@/components/product-image";
import { ProductCard } from "@/components/product-card";
import { Price } from "@/components/price";
import { AddToCart } from "@/components/add-to-cart";
import { ageLabel } from "@/lib/utils";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product) return { title: "Product not found" };
  return { title: product.name, description: product.description.slice(0, 155) };
}

export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug }, include: { category: true } });
  if (!product) notFound();

  const related = await prisma.product.findMany({
    where: { categoryId: product.categoryId, id: { not: product.id } },
    take: 4,
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: (product.pricePaise / 100).toFixed(2),
      availability: product.inStock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div className="container-nz py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="mb-6 text-sm text-ink-faint" aria-label="Breadcrumb">
        <Link href="/shop" className="hover:text-sky-deep">Shop</Link>
        <span aria-hidden> / </span>
        <Link href={`/shop?category=${product.category.slug}`} className="hover:text-sky-deep">{product.category.name}</Link>
        <span aria-hidden> / </span>
        <span className="text-ink">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <ProductImage emoji={product.emoji} tint={product.tint} className="aspect-square w-full rounded-blob shadow-card" size="text-9xl" />

        <div className="space-y-6">
          <div>
            <p className="eyebrow">{product.category.name} · {ageLabel(product.ageGroup)}</p>
            <h1 className="mt-1 font-display text-3xl font-extrabold md:text-4xl">{product.name}</h1>
          </div>
          <Price pricePaise={product.pricePaise} mrpPaise={product.mrpPaise} />
          <p className="leading-relaxed text-ink-soft">{product.description}</p>
          {product.material && (
            <p className="rounded-2xl bg-mint-soft/60 px-4 py-3 text-sm text-ink-soft">
              🌿 <span className="font-semibold">Material:</span> {product.material}
            </p>
          )}
          <AddToCart
            product={{
              id: product.id,
              slug: product.slug,
              name: product.name,
              emoji: product.emoji,
              tint: product.tint,
              pricePaise: product.pricePaise,
              sizes: product.sizes,
              colors: product.colors,
              inStock: product.inStock,
            }}
          />
          <ul className="grid gap-2 border-t border-ink/10 pt-5 text-sm text-ink-soft sm:grid-cols-2">
            <li>🚚 Free shipping over ₹999</li>
            <li>🔁 7-day easy returns</li>
            <li>🔒 Secure payments via Cashfree</li>
            <li>💵 Cash on delivery available</li>
          </ul>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 font-display text-2xl font-extrabold">Goes well with</h2>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
