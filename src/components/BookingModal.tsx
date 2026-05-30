"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, ErrorMessage, formatCurrency, Input, Textarea } from "@/components/ui";

type Service = {
  id: string;
  title: string;
  description: string;
  price: number;
  durationMins: number;
  category: { name: string };
  vendor: { businessName: string; verified: boolean };
};

export function BookingModal({
  service,
  onClose,
}: {
  service: Service;
  onClose: () => void;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(10, 0, 0, 0);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const form = new FormData(e.currentTarget);

    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        serviceId: service.id,
        scheduledAt: form.get("scheduledAt"),
        address: form.get("address"),
        notes: form.get("notes") || undefined,
      }),
    });

    if (res.status === 401 || res.status === 403) {
      router.push(`/login?callbackUrl=/services/${service.id}`);
      return;
    }

    if (!res.ok) {
      const data = await res.json();
      if (typeof data.error === "string") {
        setError(data.error);
      } else if (data.error?.scheduledAt) {
        setError(Array.isArray(data.error.scheduledAt) ? data.error.scheduledAt[0] : "Invalid date");
      } else {
        setError("Booking failed. Please check your details.");
      }
      setLoading(false);
      return;
    }

    router.push("/customer/bookings");
    router.refresh();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl border border-border bg-surface shadow-2xl sm:rounded-2xl safe-bottom">
        <div className="flex items-center justify-between border-b border-border px-4 py-3 sm:px-6">
          <p className="text-xs uppercase tracking-widest text-accent">Book service</p>
          <button
            onClick={onClose}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border text-muted hover:text-white"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="overflow-y-auto overscroll-contain px-4 py-5 sm:px-6">
          <h3 className="text-xl sm:text-2xl font-semibold text-white mb-1">{service.title}</h3>
          <p className="text-sm text-muted mb-6">
            {service.vendor.businessName} · {formatCurrency(service.price)} · {service.durationMins} min
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Date & time"
              type="datetime-local"
              name="scheduledAt"
              required
              defaultValue={tomorrow.toISOString().slice(0, 16)}
            />
            <Input
              label="Service address"
              type="text"
              name="address"
              required
              placeholder="Flat, street, city"
            />
            <Textarea
              label="Notes (optional)"
              name="notes"
              rows={3}
              placeholder="Any special instructions..."
            />

            <ErrorMessage message={error} />

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Booking..." : "Confirm booking"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
