import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const [products, posts] = await Promise.all([
    prisma.product.findMany({ select: { slug: true } }),
    prisma.blogPost.findMany({ select: { slug: true } }),
  ]);
  return [
    { url: base, priority: 1 },
    { url: `${base}/shop`, priority: 0.9 },
    { url: `${base}/about` },
    { url: `${base}/contact` },
    { url: `${base}/blog` },
    ...products.map((p) => ({ url: `${base}/product/${p.slug}`, priority: 0.8 })),
    ...posts.map((p) => ({ url: `${base}/blog/${p.slug}`, priority: 0.6 })),
  ];
}
