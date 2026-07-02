import type { Metadata } from "next";
export const metadata: Metadata = { title: "Admin Login" };

export default function AdminLoginPage({ searchParams }: { searchParams?: { error?: string } }) {
  return (
    <div className="min-h-screen bg-ink flex items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center">
          <p className="font-display text-3xl font-extrabold text-white">
            <span className="text-sky">Nu</span><span className="text-blush-deep">Nuz</span>
          </p>
          <p className="mt-1 text-sm text-white/50">Admin dashboard</p>
        </div>
        <form action="/api/admin/login" method="POST" className="bg-white rounded-3xl p-8 space-y-4 shadow-lift">
          <h1 className="font-display text-xl font-bold text-ink">Sign in</h1>
          {searchParams?.error && (
            <p className="rounded-2xl bg-blush-soft px-4 py-2 text-sm font-semibold text-blush-deep">
              Incorrect admin key
            </p>
          )}
          <div>
            <label className="label-nz" htmlFor="key">Admin key</label>
            <input
              id="key"
              name="key"
              type="password"
              required
              autoComplete="current-password"
              className="input-nz"
              placeholder="••••••••••••"
            />
          </div>
          <button type="submit" className="btn-sky w-full">Enter admin</button>
        </form>
      </div>
    </div>
  );
}
