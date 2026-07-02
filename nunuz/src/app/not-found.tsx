import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-nz py-24 text-center">
      <p className="text-7xl" aria-hidden>🧸</p>
      <h1 className="mt-4 font-display text-3xl font-extrabold">This page toddled off</h1>
      <p className="mt-2 text-ink-soft">We looked under the crib — it&apos;s not there either.</p>
      <Link href="/" className="btn-sky mt-6">Back home</Link>
    </div>
  );
}
