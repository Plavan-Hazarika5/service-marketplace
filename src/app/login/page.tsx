"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { useState, Suspense } from "react";
import { Button, ErrorMessage, Input } from "@/components/ui";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const form = new FormData(e.currentTarget);
    const result = await signIn("credentials", {
      email: form.get("email"),
      password: form.get("password"),
      redirect: false,
    });

    if (result?.error) {
      setError("Invalid email or password");
      setLoading(false);
      return;
    }

    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <div className="min-h-dvh grid-bg flex items-center justify-center px-4 py-8 safe-bottom">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <Link href="/" className="inline-flex min-h-11 items-center text-sm text-accent hover:underline">
          ← Back home
        </Link>
        <h1 className="mt-4 text-2xl sm:text-3xl font-bold text-white">Sign in</h1>
        <p className="mt-2 text-sm text-muted">Access your customer, vendor, or admin dashboard.</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <Input name="email" label="Email" type="email" required autoComplete="email" />
          <Input name="password" label="Password" type="password" required autoComplete="current-password" />
          <ErrorMessage message={error} />
          <Button type="submit" disabled={loading} className="w-full min-h-12">
            {loading ? "Signing in..." : "Sign in"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          No account?{" "}
          <Link href="/register" className="text-accent hover:underline">
            Register
          </Link>
        </p>

        <div className="mt-8 rounded-xl border border-border bg-surface-elevated p-4 text-xs text-muted space-y-1">
          <p className="font-medium text-white mb-2">Demo accounts</p>
          <p>Admin: admin@demo.com / password123</p>
          <p>Vendor: vendor@demo.com / password123</p>
          <p>Customer: customer@demo.com / password123</p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh grid-bg flex items-center justify-center text-muted">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
