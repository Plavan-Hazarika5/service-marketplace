"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Badge, Button, EmptyState, ErrorMessage, formatCurrency, formatDate, formatStatus, statusVariant } from "@/components/ui";

type Booking = {
  id: string;
  scheduledAt: string;
  status: string;
  address: string;
  service: {
    title: string;
    price: number;
    category: { name: string };
    vendor: { businessName: string };
  };
};

export function BookingList() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadBookings() {
    setError("");
    const res = await fetch("/api/bookings");
    if (res.status === 401) {
      window.location.href = "/login?callbackUrl=/customer/bookings";
      return;
    }
    if (!res.ok) {
      setError("Failed to load bookings");
      setLoading(false);
      return;
    }
    setBookings(await res.json());
    setLoading(false);
  }

  useEffect(() => {
    loadBookings();
  }, []);

  async function cancelBooking(id: string) {
    setError("");
    const res = await fetch("/api/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId: id, status: "CANCELLED" }),
    });
    if (!res.ok) {
      const data = await res.json();
      setError(typeof data.error === "string" ? data.error : "Could not cancel booking");
      return;
    }
    loadBookings();
  }

  if (loading) return <p className="mt-10 text-muted">Loading...</p>;

  if (bookings.length === 0) {
    return (
      <EmptyState
        title="No bookings yet"
        description="Browse services and book your first appointment."
        action={
          <Link href="/" className="inline-flex min-h-11 items-center text-accent hover:underline">
            Book your first service →
          </Link>
        }
      />
    );
  }

  return (
    <div className="mt-8 space-y-4">
      <ErrorMessage message={error} />
      {bookings.map((booking) => (
        <article key={booking.id} className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <Badge>{booking.service.category.name}</Badge>
                <Badge variant={statusVariant(booking.status)}>{formatStatus(booking.status)}</Badge>
              </div>
              <h2 className="text-lg font-semibold text-white">{booking.service.title}</h2>
              <p className="text-sm text-muted mt-1">
                {booking.service.vendor.businessName} · {formatCurrency(booking.service.price)}
              </p>
              <p className="text-sm text-muted mt-2">{formatDate(booking.scheduledAt)}</p>
              <p className="text-sm text-muted break-words">{booking.address}</p>
            </div>
            {["PENDING", "CONFIRMED"].includes(booking.status) && (
              <Button variant="danger" onClick={() => cancelBooking(booking.id)} className="w-full sm:w-auto">
                Cancel booking
              </Button>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
