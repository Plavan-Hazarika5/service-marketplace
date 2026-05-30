"use client";

import { useState } from "react";
import {
  Badge,
  Button,
  Card,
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
    vendor: { businessName: string };
  };
};

const NEXT_STATUS: Record<string, string[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED", "CANCELLED"],
};

export function AdminBookingManager({ bookings: initialBookings }: { bookings: Booking[] }) {
  const [bookings, setBookings] = useState(initialBookings);
  const [filter, setFilter] = useState<string>("ALL");
  const [error, setError] = useState("");

  const filtered =
    filter === "ALL" ? bookings : bookings.filter((b) => b.status === filter);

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
    const updated = await res.json();
    setBookings((prev) => prev.map((b) => (b.id === bookingId ? updated : b)));
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {["ALL", "PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED"].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`shrink-0 min-h-11 rounded-full border px-4 py-2 text-sm touch-manipulation ${
              filter === status
                ? "border-accent/40 bg-accent/10 text-accent"
                : "border-border text-muted hover:text-white"
            }`}
          >
            {status === "ALL" ? "All" : formatStatus(status)}
          </button>
        ))}
      </div>

      <ErrorMessage message={error} />

      {filtered.length === 0 ? (
        <EmptyState title="No bookings in this filter" />
      ) : (
        <div className="space-y-3">
          {filtered.map((booking) => (
            <Card key={booking.id}>
              <div className="flex flex-col gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <Badge>{booking.service.category.name}</Badge>
                    <Badge variant={statusVariant(booking.status)}>{formatStatus(booking.status)}</Badge>
                  </div>
                  <p className="font-medium text-white">{booking.service.title}</p>
                  <p className="text-sm text-muted mt-1">
                    {booking.customer.name} · {booking.service.vendor.businessName}
                  </p>
                  <p className="text-sm text-muted mt-1">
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
                      {formatStatus(status)}
                    </Button>
                  ))}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
