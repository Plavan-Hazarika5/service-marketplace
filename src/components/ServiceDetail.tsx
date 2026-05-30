"use client";

import { useState } from "react";
import { BookingModal } from "@/components/BookingModal";
import { Badge, Button, formatCurrency } from "@/components/ui";

type Service = {
  id: string;
  title: string;
  description: string;
  price: number;
  durationMins: number;
  category: { name: string };
  vendor: { businessName: string; verified: boolean; bio: string | null };
};

export function ServiceDetailClient({ service }: { service: Service }) {
  const [showBooking, setShowBooking] = useState(false);

  return (
    <>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button onClick={() => setShowBooking(true)} className="w-full sm:w-auto min-h-12 text-base">
          Book now · {formatCurrency(service.price)}
        </Button>
      </div>

      {showBooking && (
        <BookingModal service={service} onClose={() => setShowBooking(false)} />
      )}
    </>
  );
}

export function ServiceDetailHeader({ service }: { service: Service }) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <Badge>{service.category.name}</Badge>
        {service.vendor.verified && <Badge variant="success">Verified vendor</Badge>}
      </div>
      <h1 className="text-3xl sm:text-4xl font-bold text-white">{service.title}</h1>
      <p className="mt-4 text-base sm:text-lg text-muted leading-relaxed">{service.description}</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs text-muted uppercase tracking-wider">Price</p>
          <p className="mt-1 text-xl font-bold text-white">{formatCurrency(service.price)}</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs text-muted uppercase tracking-wider">Duration</p>
          <p className="mt-1 text-xl font-bold text-white">{service.durationMins} min</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs text-muted uppercase tracking-wider">Vendor</p>
          <p className="mt-1 text-lg font-semibold text-white">{service.vendor.businessName}</p>
          {service.vendor.bio && (
            <p className="mt-1 text-sm text-muted line-clamp-2">{service.vendor.bio}</p>
          )}
        </div>
      </div>
    </>
  );
}
