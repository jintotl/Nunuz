import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { TINT_GRADIENTS } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Blog",
  description: "Parenting tips, baby fashion notes, gift guides and gentle baby-care advice from NuNuz.",
};
export const revalidate = 600;

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="container-nz py-12">
      <header className="mb-10 text-center">
        <p className="eyebrow">The NuNuz journal</p>
        <h1 className="font-display text-4xl font-extrabold">Notes for tiny humans&apos; humans</h1>
      </header>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <Link key={post.id} href={`/blog/${post.slug}`} className="card-nz group overflow-hidden">
            <div className={`flex aspect-[5/3] items-center justify-center bg-gradient-to-br ${TINT_GRADIENTS[post.tint] ?? TINT_GRADIENTS.lav}`}>
              <span className="text-6xl transition-transform duration-300 group-hover:scale-110" aria-hidden>{post.emoji}</span>
            </div>
            <div className="space-y-2 p-5">
              <span className="rounded-full bg-lav-soft px-3 py-1 text-xs font-bold text-lav-deep">{post.tag}</span>
              <h2 className="font-display text-xl font-bold leading-snug group-hover:text-sky-deep">{post.title}</h2>
              <p className="line-clamp-2 text-sm text-ink-soft">{post.excerpt}</p>
              <p className="text-xs text-ink-faint">
                {new Date(post.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
