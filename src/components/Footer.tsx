import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-surface/40 safe-bottom">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="font-semibold text-white">ServiceMarket</p>
          <p className="mt-1 text-sm text-muted">Multi-tenant home services marketplace</p>
        </div>
        <div className="flex flex-wrap gap-4 text-sm text-muted">
          <Link href="/#services" className="hover:text-white transition-colors">
            Services
          </Link>
          <Link href="/login" className="hover:text-white transition-colors">
            Sign in
          </Link>
          <Link href="/register" className="hover:text-white transition-colors">
            Register
          </Link>
        </div>
      </div>
    </footer>
  );
}
