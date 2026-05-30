import Link from "next/link";
import { auth } from "@/lib/auth";
import { signOutAction } from "@/lib/actions";
import { ROLE_HOME, ROLE_LABELS } from "@/lib/rbac";
import { DesktopNav, MobileNav } from "@/components/MobileNav";

export async function Navbar() {
  const session = await auth();
  const navSession = session?.user
    ? { name: session.user.name ?? "User", role: session.user.role }
    : null;

  return (
    <header className="sticky top-0 z-50 border-b border-border glass safe-top">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">
        <Link href="/" className="group flex min-w-0 items-center gap-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent/20 text-sm font-bold text-accent">
            SM
          </span>
          <span className="truncate font-semibold tracking-tight text-white group-hover:text-accent transition-colors">
            ServiceMarket
          </span>
        </Link>

        <DesktopNav session={navSession} />

        <div className="flex items-center gap-2 sm:gap-3">
          {session?.user ? (
            <>
              <div className="hidden text-right lg:block">
                <p className="text-sm font-medium text-white">{session.user.name}</p>
                <p className="text-xs text-muted">{ROLE_LABELS[session.user.role]}</p>
              </div>
              <Link
                href={ROLE_HOME[session.user.role]}
                className="hidden sm:inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm text-white/80 hover:border-accent/40 hover:text-white transition-colors"
              >
                Dashboard
              </Link>
              <form action={signOutAction} className="hidden sm:block">
                <button
                  type="submit"
                  className="min-h-11 rounded-full bg-accent/10 px-4 text-sm font-medium text-accent hover:bg-accent/20 transition-colors"
                >
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden sm:inline-flex min-h-11 items-center rounded-full px-4 text-sm text-white/80 hover:text-white transition-colors"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="hidden sm:inline-flex min-h-11 items-center rounded-full bg-accent px-4 text-sm font-medium text-white hover:bg-accent/90 transition-colors glow-purple"
              >
                Get started
              </Link>
            </>
          )}
          <MobileNav session={navSession} />
        </div>
      </div>
    </header>
  );
}
