"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import { Button, ErrorMessage, Input } from "@/components/ui";

function parseRegisterError(error: unknown): string {
  if (typeof error === "string") return error;
  if (error && typeof error === "object") {
    const fields = error as Record<string, string[] | undefined>;
    const first = Object.values(fields).flat().find(Boolean);
    if (first) return first;
  }
  return "Registration failed";
}

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultRole = searchParams.get("role") === "VENDOR" ? "VENDOR" : "CUSTOMER";
  const [role, setRole] = useState<"CUSTOMER" | "VENDOR">(defaultRole);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (searchParams.get("role") === "VENDOR") {
      setRole("VENDOR");
    }
  }, [searchParams]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const form = new FormData(e.currentTarget);
    const payload = {
      name: form.get("name"),
      email: form.get("email"),
      password: form.get("password"),
      role,
      businessName: role === "VENDOR" ? form.get("businessName") : undefined,
    };

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(parseRegisterError(data.error));
      setLoading(false);
      return;
    }

    const signInResult = await signIn("credentials", {
      email: payload.email,
      password: payload.password,
      redirect: false,
    });

    if (signInResult?.error) {
      router.push("/login");
      return;
    }

    router.push(role === "VENDOR" ? "/vendor/dashboard" : "/");
    router.refresh();
  }

  return (
    <div className="min-h-dvh grid-bg flex items-center justify-center px-4 py-8 safe-bottom">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <Link href="/" className="inline-flex min-h-11 items-center text-sm text-accent hover:underline">
          ← Back home
        </Link>
        <h1 className="mt-4 text-2xl sm:text-3xl font-bold text-white">Create account</h1>
        <p className="mt-2 text-sm text-muted">
          {role === "VENDOR"
            ? "Register your business and start offering services."
            : "Join as a customer or service vendor."}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-2 rounded-xl border border-border p-1">
          {(["CUSTOMER", "VENDOR"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={`min-h-11 rounded-lg text-sm font-medium transition-colors touch-manipulation ${
                role === r ? "bg-accent text-white" : "text-muted hover:text-white"
              }`}
            >
              {r === "CUSTOMER" ? "Customer" : "Vendor"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Input name="name" label="Full name" required autoComplete="name" />
          <Input name="email" label="Email" type="email" required autoComplete="email" />
          <Input name="password" label="Password" type="password" required minLength={8} autoComplete="new-password" />
          {role === "VENDOR" && (
            <Input name="businessName" label="Business name" required />
          )}
          <ErrorMessage message={error} />
          <Button type="submit" disabled={loading} className="w-full min-h-12">
            {loading ? "Creating account..." : role === "VENDOR" ? "Create vendor account" : "Create account"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          Already have an account?{" "}
          <Link href="/login" className="text-accent hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh grid-bg flex items-center justify-center text-muted">Loading...</div>}>
      <RegisterForm />
    </Suspense>
  );
}
