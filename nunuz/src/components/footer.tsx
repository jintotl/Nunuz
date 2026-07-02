import Link from "next/link";
import { CloudDivider } from "@/components/cloud-divider";

export function Footer() {
  return (
    <footer className="mt-20">
      <CloudDivider className="text-lav-soft" />
      <div className="bg-lav-soft pb-10 pt-6">
        <div className="container-nz grid gap-10 md:grid-cols-4">
          <div className="space-y-3">
            <p className="font-display text-2xl font-extrabold">
              <span className="text-sky-deep">Nu</span>
              <span className="text-blush-deep">Nuz</span> ☁️
            </p>
            <p className="text-sm text-ink-soft">
              Little Smiles, Big Adventures. Soft, safe, and seriously cute essentials for ages 0–3.
            </p>
          </div>

          <nav aria-label="Shop">
            <p className="mb-3 font-display font-bold text-ink">Shop</p>
            <ul className="space-y-2 text-sm text-ink-soft">
              <li><Link className="hover:text-sky-deep" href="/shop?gender=girls">Baby Girls</Link></li>
              <li><Link className="hover:text-sky-deep" href="/shop?gender=boys">Baby Boys</Link></li>
              <li><Link className="hover:text-sky-deep" href="/shop?gender=unisex">Unisex</Link></li>
              <li><Link className="hover:text-sky-deep" href="/shop">All products</Link></li>
            </ul>
          </nav>

          <nav aria-label="Company">
            <p className="mb-3 font-display font-bold text-ink">NuNuz</p>
            <ul className="space-y-2 text-sm text-ink-soft">
              <li><Link className="hover:text-sky-deep" href="/about">Our story</Link></li>
              <li><Link className="hover:text-sky-deep" href="/blog">Blog</Link></li>
              <li><Link className="hover:text-sky-deep" href="/contact">Contact us</Link></li>
            </ul>
          </nav>

          <div>
            <p className="mb-3 font-display font-bold text-ink">Payments</p>
            <p className="text-sm text-ink-soft">
              UPI · Cards · Net Banking · Wallets · Cash on Delivery
            </p>
            <p className="mt-2 text-xs text-ink-faint">
              Secured by Cashfree Payments. We never see or store your card details.
            </p>
          </div>
        </div>
        <p className="container-nz mt-10 border-t border-ink/10 pt-6 text-center text-xs text-ink-faint">
          © {new Date().getFullYear()} NuNuz · Made with 💛 for tiny humans
        </p>
      </div>
    </footer>
  );
}
