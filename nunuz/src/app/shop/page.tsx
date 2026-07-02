import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { ProductCard } from "@/components/product-card";
import { AGE_GROUPS, cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Shop",
  description: "Browse baby & toddler clothing, toys and gift sets by age, gender and price.",
};

const SORTS = [
  { value: "new", label: "Newest" },
  { value: "price-asc", label: "Price: low → high" },
  { value: "price-desc", label: "Price: high → low" },
] as const;

type Search = { age?: string; gender?: string; category?: string; sort?: string; page?: string };

const PER_PAGE = 12;

export default async function ShopPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);

  const where: Prisma.ProductWhereInput = {};
  if (sp.age) where.ageGroup = sp.age;
  if (sp.gender) where.gender = sp.gender;
  if (sp.category) where.category = { slug: sp.category };

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    sp.sort === "price-asc" ? { pricePaise: "asc" } :
    sp.sort === "price-desc" ? { pricePaise: "desc" } :
    { createdAt: "desc" };

  const [products, total, categories] = await Promise.all([
    prisma.product.findMany({ where, orderBy, skip: (page - 1) * PER_PAGE, take: PER_PAGE }),
    prisma.product.count({ where }),
    prisma.category.findMany(),
  ]);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));

  const qs = (patch: Partial<Search>) => {
    const params = new URLSearchParams();
    const next = { ...sp, ...patch };
    for (const [k, v] of Object.entries(next)) if (v) params.set(k, String(v));
    const s = params.toString();
    return s ? `/shop?${s}` : "/shop";
  };

  const chip = (active: boolean) =>
    cn(
      "rounded-full border-2 px-4 py-1.5 font-display text-sm font-semibold transition-colors",
      active ? "border-sky-deep bg-sky-soft text-sky-deep" : "border-ink/10 bg-white text-ink-soft hover:border-sky"
    );

  return (
    <div className="container-nz py-10">
      <header className="mb-8">
        <p className="eyebrow">The whole toybox</p>
        <h1 className="font-display text-3xl font-extrabold md:text-4xl">Shop NuNuz</h1>
        <p className="mt-1 text-ink-soft">{total} adorable thing{total === 1 ? "" : "s"} found</p>
      </header>

      {/* Filters */}
      <div className="mb-8 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-sm font-semibold text-ink-faint">Age:</span>
          <Link href={qs({ age: undefined, page: undefined })} className={chip(!sp.age)}>All</Link>
          {AGE_GROUPS.map((a) => (
            <Link key={a.value} href={qs({ age: a.value, page: undefined })} className={chip(sp.age === a.value)}>
              {a.emoji} {a.label}
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-sm font-semibold text-ink-faint">For:</span>
          {[
            { v: undefined, l: "Everyone" },
            { v: "girls", l: "Girls 🎀" },
            { v: "boys", l: "Boys 🚂" },
            { v: "unisex", l: "Unisex 🌈" },
          ].map((g) => (
            <Link key={g.l} href={qs({ gender: g.v, page: undefined })} className={chip(sp.gender === g.v || (!sp.gender && !g.v))}>
              {g.l}
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-sm font-semibold text-ink-faint">Category:</span>
          <Link href={qs({ category: undefined, page: undefined })} className={chip(!sp.category)}>All</Link>
          {categories.map((c) => (
            <Link key={c.id} href={qs({ category: c.slug, page: undefined })} className={chip(sp.category === c.slug)}>
              {c.emoji} {c.name}
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-sm font-semibold text-ink-faint">Sort:</span>
          {SORTS.map((s) => (
            <Link key={s.value} href={qs({ sort: s.value, page: undefined })} className={chip((sp.sort ?? "new") === s.value)}>
              {s.label}
            </Link>
          ))}
        </div>
      </div>

      {products.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-6xl" aria-hidden>🔍</p>
          <h2 className="mt-4 font-display text-2xl font-bold">Nothing matches those filters</h2>
          <p className="mt-2 text-ink-soft">Try widening the age range or clearing a filter.</p>
          <Link href="/shop" className="btn-ghost mt-6">Clear all filters</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}

      {pages > 1 && (
        <nav className="mt-10 flex justify-center gap-2" aria-label="Pagination">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <Link key={n} href={qs({ page: String(n) })} className={chip(page === n)} aria-current={page === n ? "page" : undefined}>
              {n}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
