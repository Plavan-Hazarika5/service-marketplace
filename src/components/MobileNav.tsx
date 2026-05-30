"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { signOutAction } from "@/lib/actions";
import { ROLE_HOME, ROLE_LABELS } from "@/lib/rbac";
import type { Role } from "@/generated/prisma/client";

type NavSession = {
  name: string;
  role: Role;
} | null;

function NavLinks({
  session,
  onNavigate,
  className = "",
}: {
  session: NavSession;
  onNavigate?: () => void;
  className?: string;
}) {
  return (
    <nav className={`flex flex-col gap-1 md:flex-row md:items-center md:gap-6 ${className}`}>
      <Link
        href="/#services"
        onClick={onNavigate}
        className="min-h-11 flex items-center rounded-lg px-3 text-sm text-muted hover:text-white hover:bg-white/5 md:min-h-0 md:px-0 md:hover:bg-transparent transition-colors"
      >
        Services
      </Link>
      {session?.role === "CUSTOMER" && (
        <Link
          href="/customer/bookings"
          onClick={onNavigate}
          className="min-h-11 flex items-center rounded-lg px-3 text-sm text-muted hover:text-white hover:bg-white/5 md:min-h-0 md:px-0 md:hover:bg-transparent transition-colors"
        >
          My Bookings
        </Link>
      )}
      {session?.role === "VENDOR" && (
        <Link
          href="/vendor/dashboard"
          onClick={onNavigate}
          className="min-h-11 flex items-center rounded-lg px-3 text-sm text-muted hover:text-white hover:bg-white/5 md:min-h-0 md:px-0 md:hover:bg-transparent transition-colors"
        >
          Vendor Dashboard
        </Link>
      )}
      {session?.role === "ADMIN" && (
        <Link
          href="/admin/dashboard"
          onClick={onNavigate}
          className="min-h-11 flex items-center rounded-lg px-3 text-sm text-muted hover:text-white hover:bg-white/5 md:min-h-0 md:px-0 md:hover:bg-transparent transition-colors"
        >
          Admin
        </Link>
      )}
    </nav>
  );
}

export function MobileNav({ session }: { session: NavSession }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border text-white/80 hover:text-white"
        aria-label="Open menu"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>

      {open && (
        <div className="fixed inset-0 z-[60]">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-0 flex h-full w-[min(100%,320px)] flex-col border-l border-border bg-surface p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <div className="flex items-center justify-between mb-6">
              <span className="font-semibold text-white">Menu</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border text-muted hover:text-white"
                aria-label="Close menu"
              >
                ✕
              </button>
            </div>

            {session && (
              <div className="mb-4 rounded-xl border border-border bg-surface-elevated p-4">
                <p className="font-medium text-white">{session.name}</p>
                <p className="text-xs text-muted">{ROLE_LABELS[session.role]}</p>
              </div>
            )}

            <NavLinks session={session} onNavigate={() => setOpen(false)} className="flex-1" />

            <div className="mt-4 space-y-2 border-t border-border pt-4">
              {session ? (
                <>
                  <Link
                    href={ROLE_HOME[session.role]}
                    onClick={() => setOpen(false)}
                    className="flex min-h-11 items-center justify-center rounded-xl border border-border text-sm text-white/80"
                  >
                    Dashboard
                  </Link>
                  <form action={signOutAction}>
                    <button
                      type="submit"
                      className="flex min-h-11 w-full items-center justify-center rounded-xl bg-accent/10 text-sm font-medium text-accent"
                    >
                      Sign out
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setOpen(false)}
                    className="flex min-h-11 items-center justify-center rounded-xl border border-border text-sm text-white/80"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setOpen(false)}
                    className="flex min-h-11 items-center justify-center rounded-xl bg-accent text-sm font-medium text-white"
                  >
                    Get started
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function DesktopNav({ session }: { session: NavSession }) {
  return <NavLinks session={session} className="hidden md:flex" />;
}
