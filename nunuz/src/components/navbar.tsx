"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useCart, cartCount } from "@/store/cart";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/shop?gender=girls", label: "Baby Girls" },
  { href: "/shop?gender=boys", label: "Baby Boys" },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/track", label: "Track Order" },
];

export function Navbar() {
  const pathname = usePathname();
  const items = useCart((s) => s.items);
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState(false);

  // Avoid hydration mismatch: cart is read from localStorage after mount
  useEffect(() => setCount(cartCount(items)), [items]);
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="sticky top-0 z-50 border-b border-ink/5 bg-cream/85 backdrop-blur-md">
      <nav className="container-nz flex h-16 items-center justify-between gap-4" aria-label="Main">
        <Link href="/" className="flex items-center gap-2" aria-label="NuNuz home">
          <span aria-hidden className="text-2xl">☁️</span>
          <span className="font-display text-2xl font-extrabold tracking-tight">
            <span className="text-sky-deep">Nu</span>
            <span className="text-blush-deep">Nuz</span>
          </span>
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className={cn(
                  "rounded-full px-4 py-2 font-display text-sm font-semibold transition-colors",
                  pathname === l.href.split("?")[0] && l.href !== "/shop?gender=girls" && l.href !== "/shop?gender=boys"
                    ? "bg-sky-soft text-sky-deep"
                    : "text-ink-soft hover:bg-sun-soft hover:text-ink"
                )}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <Link
            href="/cart"
            className="relative rounded-full bg-white p-2.5 shadow-card transition-transform hover:-translate-y-0.5"
            aria-label={`Cart, ${count} items`}
          >
            <ShoppingBag className="h-5 w-5 text-ink" aria-hidden />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-blush-deep px-1 font-display text-xs font-bold text-white">
                {count}
              </span>
            )}
          </Link>
          <button
            className="rounded-full bg-white p-2.5 shadow-card lg:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-ink/5 bg-cream lg:hidden">
          <ul className="container-nz flex flex-col gap-1 py-3">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="block rounded-2xl px-4 py-3 font-display font-semibold text-ink hover:bg-sun-soft"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
