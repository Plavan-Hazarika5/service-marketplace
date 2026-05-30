import Link from "next/link";
import { auth } from "@/lib/auth";
import { signOutForVendorRegistration } from "@/lib/actions";

export async function BecomeVendorButton() {
  const session = await auth();

  if (session?.user?.role === "VENDOR") {
    return (
      <Link
        href="/vendor/dashboard"
        className="inline-flex min-h-12 items-center justify-center rounded-full border border-border px-6 py-3 text-sm text-white/80 hover:border-accent/40 hover:text-white transition-colors touch-manipulation"
      >
        Vendor dashboard →
      </Link>
    );
  }

  if (session?.user?.role === "ADMIN") {
    return (
      <Link
        href="/admin/dashboard"
        className="inline-flex min-h-12 items-center justify-center rounded-full border border-border px-6 py-3 text-sm text-white/80 hover:border-accent/40 hover:text-white transition-colors touch-manipulation"
      >
        Admin dashboard →
      </Link>
    );
  }

  if (session?.user?.role === "CUSTOMER") {
    return (
      <form action={signOutForVendorRegistration}>
        <button
          type="submit"
          className="inline-flex min-h-12 w-full items-center justify-center rounded-full border border-border px-6 py-3 text-sm text-white/80 hover:border-accent/40 hover:text-white transition-colors touch-manipulation sm:w-auto"
        >
          Join as vendor
        </button>
      </form>
    );
  }

  return (
    <Link
      href="/register?role=VENDOR"
      className="inline-flex min-h-12 items-center justify-center rounded-full border border-border px-6 py-3 text-sm text-white/80 hover:border-accent/40 hover:text-white transition-colors touch-manipulation"
    >
      Join as vendor
    </Link>
  );
}
