import type { Metadata } from "next";
import Link from "next/link";
import { CloudDivider } from "@/components/cloud-divider";

export const metadata: Metadata = {
  title: "About us",
  description: "The NuNuz story: why we make soft, safe, seriously cute essentials for ages 0–3.",
};

export default function AboutPage() {
  return (
    <>
      <section className="bg-gradient-to-b from-blush-soft to-cream">
        <div className="container-nz py-16 text-center">
          <p className="eyebrow">Our story</p>
          <h1 className="mx-auto max-w-2xl font-display text-4xl font-extrabold md:text-5xl">
            Built by parents who read every label twice
          </h1>
        </div>
        <CloudDivider className="text-cream" />
      </section>

      <div className="container-nz max-w-3xl space-y-12 py-12">
        <section className="space-y-4 leading-relaxed text-ink-soft">
          <p>
            NuNuz started the way most good baby things do — at 3 a.m., with a newborn, a phone, and forty open
            tabs. We were hunting for a onesie that was actually soft, actually safe, and didn&apos;t look like it
            was designed in 1994. We couldn&apos;t find one place that got all three right, so we built it.
          </p>
          <p>
            Every product we stock is chosen the same way we&apos;d choose for our own kids: fabric first, stitching
            second, cuteness a very close third. If we wouldn&apos;t put it on our own baby, it doesn&apos;t go on the site.
          </p>
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          <div className="card-nz bg-mint-soft/60 p-6">
            <p className="text-3xl" aria-hidden>🎯</p>
            <h2 className="mt-2 font-display text-xl font-bold">Our mission</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Make dressing (and delighting) little ones effortless for busy parents — honest fabrics, honest
              prices, delivered fast.
            </p>
          </div>
          <div className="card-nz bg-lav-soft/60 p-6">
            <p className="text-3xl" aria-hidden>🔭</p>
            <h2 className="mt-2 font-display text-xl font-bold">Our vision</h2>
            <p className="mt-1 text-sm text-ink-soft">
              To be the most trusted first stop for every Indian family&apos;s 0–3 journey, from the hospital bag to
              the first birthday cake smash.
            </p>
          </div>
        </section>

        <section>
          <h2 className="mb-4 font-display text-2xl font-extrabold">Why families choose NuNuz</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {[
              ["🌿", "Skin-safe fabrics", "Organic cotton, azo-free dyes, nickel-free snaps."],
              ["📏", "True-to-age sizing", "Sizes tested on real (wriggly) babies, not mannequins."],
              ["🚚", "Fast, careful delivery", "Sturdy, pretty packaging that survives the courier."],
              ["💬", "Humans on support", "Real answers from real parents, 7 days a week."],
            ].map(([emoji, title, text]) => (
              <li key={title} className="card-nz flex gap-3 p-5">
                <span className="text-2xl" aria-hidden>{emoji}</span>
                <span>
                  <span className="block font-display font-bold">{title}</span>
                  <span className="text-sm text-ink-soft">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <div className="text-center">
          <Link href="/shop" className="btn-gradient">Meet the collection →</Link>
        </div>
      </div>
    </>
  );
}
