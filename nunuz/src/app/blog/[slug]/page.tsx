import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TINT_GRADIENTS } from "@/lib/utils";

type Params = { params: Promise<{ slug: string }> };
export const revalidate = 600;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post) return { title: "Post not found" };
  return { title: post.title, description: post.excerpt };
}

export default async function BlogPostPage({ params }: Params) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post) notFound();

  const paragraphs = post.content.split("\n\n").filter(Boolean);

  return (
    <article className="container-nz max-w-3xl py-12">
      <Link href="/blog" className="text-sm font-semibold text-sky-deep hover:underline">← All posts</Link>
      <div className={`mt-4 flex aspect-[3/1] items-center justify-center rounded-blob bg-gradient-to-br ${TINT_GRADIENTS[post.tint] ?? TINT_GRADIENTS.lav}`}>
        <span className="text-7xl" aria-hidden>{post.emoji}</span>
      </div>
      <header className="mt-8">
        <span className="rounded-full bg-lav-soft px-3 py-1 text-xs font-bold text-lav-deep">{post.tag}</span>
        <h1 className="mt-3 font-display text-3xl font-extrabold md:text-4xl">{post.title}</h1>
        <p className="mt-2 text-sm text-ink-faint">
          {new Date(post.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
        </p>
      </header>
      <div className="mt-8 space-y-5 leading-relaxed text-ink-soft">
        {paragraphs.map((p, i) =>
          p.startsWith("## ") ? (
            <h2 key={i} className="pt-2 font-display text-2xl font-bold text-ink">{p.slice(3)}</h2>
          ) : (
            <p key={i}>{p}</p>
          )
        )}
      </div>
      <div className="mt-12 rounded-blob bg-sun-soft/70 p-8 text-center">
        <p className="font-display text-xl font-bold">Shopping for a little one?</p>
        <Link href="/shop" className="btn-gradient mt-4">Browse the collection</Link>
      </div>
    </article>
  );
}
