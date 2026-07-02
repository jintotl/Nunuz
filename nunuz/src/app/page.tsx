import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/product-card";
import { CloudDivider } from "@/components/cloud-divider";
import { AGE_GROUPS, TINT_GRADIENTS } from "@/lib/utils";

export const revalidate = 300; // ISR: refresh homepage data every 5 minutes

export default async function HomePage() {
  const [bestSellers, newArrivals, categories] = await Promise.all([
    prisma.product.findMany({ where: { isBestSeller: true }, take: 8 }),
    prisma.product.findMany({ where: { isNew: true }, take: 4, orderBy: { createdAt: "desc" } }),
    prisma.category.findMany(),
  ]);

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-sky-soft via-cream to-cream">
        <span aria-hidden className="absolute left-[8%] top-16 animate-float text-5xl opacity-80">🎈</span>
        <span aria-hidden className="absolute right-[10%] top-24 animate-float-slow text-6xl opacity-70">☁️</span>
        <span aria-hidden className="absolute left-[18%] bottom-24 animate-drift text-4xl opacity-60">☁️</span>
        <span aria-hidden className="absolute right-[22%] bottom-16 animate-float text-4xl opacity-80">🪁</span>

        <div className="container-nz flex flex-col items-center gap-6 py-20 text-center md:py-28">
          <p className="eyebrow">Ages 0–3 · Free shipping over ₹999</p>
          <h1 className="max-w-3xl font-display text-4xl font-extrabold leading-tight md:text-6xl">
            Little Smiles,<br />
            <span className="bg-gradient-to-r from-sky-deep via-lav-deep to-blush-deep bg-clip-text text-transparent">
              Big Adventures
            </span>
          </h1>
          <p className="max-w-xl text-ink-soft md:text-lg">
            Buttery-soft rompers, giggly toys and gift sets that make grown-ups say
            &ldquo;awww&rdquo; before the baby does.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/shop?gender=girls" className="btn-gradient">Shop Girls 🎀</Link>
            <Link href="/shop?gender=boys" className="btn-sky">Shop Boys 🚂</Link>
            <Link href="/shop" className="btn-ghost">Everything</Link>
          </div>
        </div>
        <CloudDivider className="text-cream" />
      </section>

      {/* ── Shop by age ─────────────────────────────────────── */}
      <section className="container-nz py-14">
        <div className="mb-8 text-center">
          <p className="eyebrow">Just their size</p>
          <h2 className="font-display text-3xl font-extrabold">Shop by age</h2>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {AGE_GROUPS.map((age) => (
            <Link
              key={age.value}
              href={`/shop?age=${age.value}`}
              className={`card-nz group flex flex-col items-center gap-2 bg-gradient-to-br p-6 text-center ${TINT_GRADIENTS[age.tint]}`}
            >
              <span className="text-4xl transition-transform duration-300 group-hover:scale-125" aria-hidden>
                {age.emoji}
              </span>
              <span className="font-display font-bold text-ink">{age.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Categories ──────────────────────────────────────── */}
      <section className="bg-sun-soft/50 py-14">
        <div className="container-nz">
          <div className="mb-8 text-center">
            <p className="eyebrow">Pick a lane</p>
            <h2 className="font-display text-3xl font-extrabold">Featured categories</h2>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/shop?category=${c.slug}`}
                className={`card-nz group flex flex-col items-center gap-2 bg-gradient-to-br p-8 text-center ${TINT_GRADIENTS[c.tint] ?? ""}`}
              >
                <span className="text-5xl transition-transform duration-300 group-hover:-translate-y-1" aria-hidden>{c.emoji}</span>
                <span className="font-display text-lg font-bold">{c.name}</span>
                {c.tagline && <span className="text-xs text-ink-soft">{c.tagline}</span>}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Best sellers ────────────────────────────────────── */}
      <section className="container-nz py-14">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Parent approved</p>
            <h2 className="font-display text-3xl font-extrabold">Best sellers</h2>
          </div>
          <Link href="/shop" className="btn-ghost">View all →</Link>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {bestSellers.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* ── New arrivals ────────────────────────────────────── */}
      {newArrivals.length > 0 && (
        <section className="bg-lav-soft/50 py-14">
          <div className="container-nz">
            <div className="mb-8 text-center">
              <p className="eyebrow">Fresh off the stork</p>
              <h2 className="font-display text-3xl font-extrabold">New arrivals</h2>
            </div>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {newArrivals.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── Trust strip ─────────────────────────────────────── */}
      <section className="container-nz grid gap-4 py-14 sm:grid-cols-3">
        {[
          { emoji: "🌿", title: "Certified soft", text: "Organic cotton & azo-free dyes, tested for delicate skin." },
          { emoji: "🚚", title: "Doorstep in days", text: "Fast shipping across India, free over ₹999." },
          { emoji: "🔒", title: "Safe payments", text: "UPI, cards, wallets & COD — secured by Cashfree." },
        ].map((f) => (
          <div key={f.title} className="card-nz p-6 text-center">
            <p className="text-4xl" aria-hidden>{f.emoji}</p>
            <h3 className="mt-2 font-display text-lg font-bold">{f.title}</h3>
            <p className="mt-1 text-sm text-ink-soft">{f.text}</p>
          </div>
        ))}
      </section>
    </>
  );
}
