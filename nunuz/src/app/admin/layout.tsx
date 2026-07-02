import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { BarChart3, Box, ShoppingCart, Tag, Home, LogOut } from "lucide-react";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · NuNuz Admin" } };

const NAV = [
  { href: "/admin",          label: "Dashboard",  icon: BarChart3 },
  { href: "/admin/orders",   label: "Orders",     icon: ShoppingCart },
  { href: "/admin/products", label: "Products",   icon: Box },
  { href: "/admin/coupons",  label: "Coupons",    icon: Tag },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_token")?.value ?? "";
  const key   = process.env.ADMIN_API_KEY ?? "";

  // Simple cookie-based guard. Redirect to login if not authenticated.
  if (!key || token !== key) {
    redirect("/admin/login");
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 w-56 bg-ink text-white flex flex-col shadow-xl">
        <div className="px-5 py-5 border-b border-white/10">
          <p className="font-display text-xl font-extrabold">
            <span className="text-sky">Nu</span><span className="text-blush-deep">Nuz</span>{" "}
            <span className="text-xs font-normal text-white/50">Admin</span>
          </p>
        </div>
        <nav className="flex-1 py-4">
          <ul className="space-y-0.5 px-2">
            {NAV.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold text-white/70 hover:bg-white/10 hover:text-white transition-colors"
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="border-t border-white/10 px-3 py-3 space-y-1">
          <Link href="/" className="flex items-center gap-3 rounded-xl px-4 py-2 text-xs text-white/50 hover:text-white hover:bg-white/10 transition-colors">
            <Home className="h-4 w-4" /> View storefront
          </Link>
          <form action="/api/admin/logout" method="POST">
            <button type="submit" className="flex w-full items-center gap-3 rounded-xl px-4 py-2 text-xs text-white/50 hover:text-white hover:bg-white/10 transition-colors">
              <LogOut className="h-4 w-4" /> Log out
            </button>
          </form>
        </div>
      </aside>

      {/* Main */}
      <div className="ml-56 flex-1">
        <main className="min-h-screen p-6 md:p-8">{children}</main>
      </div>
    </div>
  );
}
