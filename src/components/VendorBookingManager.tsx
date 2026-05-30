"use client";

import { useEffect, useState } from "react";
import {
  Badge,
  Button,
  EmptyState,
  ErrorMessage,
  formatCurrency,
  formatDate,
  formatStatus,
  statusVariant,
} from "@/components/ui";

type Booking = {
  id: string;
  scheduledAt: string;
  status: string;
  address: string;
  customer: { name: string; email: string };
  service: {
    title: string;
    price: number;
    category: { name: string };
  };
};

const NEXT_STATUS: Record<string, string[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED", "CANCELLED"],
};

export function VendorBookingManager() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadBookings() {
    setError("");
    const res = await fetch("/api/bookings");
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

  async function updateStatus(bookingId: string, status: string) {
    setError("");
    const res = await fetch("/api/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId, status }),
    });
    if (!res.ok) {
      const data = await res.json();
      setError(typeof data.error === "string" ? data.error : "Update failed");
      return;
    }
    loadBookings();
  }

  if (loading) return <p className="text-muted">Loading bookings...</p>;

  if (bookings.length === 0) {
    return <EmptyState title="No incoming bookings yet" description="New customer bookings will appear here." />;
  }

  return (
    <div className="space-y-4">
      <ErrorMessage message={error} />
      {bookings.map((booking) => (
        <article key={booking.id} className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
          <div className="flex flex-col gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <Badge>{booking.service.category.name}</Badge>
                <Badge variant={statusVariant(booking.status)}>{formatStatus(booking.status)}</Badge>
              </div>
              <h3 className="text-lg font-semibold text-white">{booking.service.title}</h3>
              <p className="text-sm text-muted mt-1">
                {booking.customer.name} · {booking.customer.email}
              </p>
              <p className="text-sm text-muted mt-2">
                {formatDate(booking.scheduledAt)} · {formatCurrency(booking.service.price)}
              </p>
              <p className="text-sm text-muted break-words">{booking.address}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {(NEXT_STATUS[booking.status] || []).map((status) => (
                <Button
                  key={status}
                  variant="secondary"
                  onClick={() => updateStatus(booking.id, status)}
                  className="rounded-full text-xs sm:text-sm"
                >
                  Mark {formatStatus(status)}
                </Button>
              ))}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
