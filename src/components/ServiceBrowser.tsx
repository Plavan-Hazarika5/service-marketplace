"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BookingModal } from "@/components/BookingModal";
import { Badge, Button, formatCurrency } from "@/components/ui";

type Category = { id: string; name: string; slug: string; icon: string | null };
type Service = {
  id: string;
  title: string;
  description: string;
  price: number;
  durationMins: number;
  category: { name: string; slug: string };
  vendor: { businessName: string; verified: boolean };
};

export function ServiceBrowser({
  services,
  categories,
  initialSearch = "",
}: {
  services: Service[];
  categories: Category[];
  initialSearch?: string;
}) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [search, setSearch] = useState(initialSearch);
  const [selectedService, setSelectedService] = useState<Service | null>(null);

  const filtered = useMemo(() => {
    let result = services;
    if (activeCategory) {
      result = result.filter((s) => s.category.slug === activeCategory);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q) ||
          s.vendor.businessName.toLowerCase().includes(q),
      );
    }
    return result;
  }, [services, activeCategory, search]);

  return (
    <>
      <div className="mb-6">
        <label className="block">
          <span className="sr-only">Search services</span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search cleaning, salon, repairs..."
            className="w-full min-h-11 rounded-2xl border border-border bg-surface px-4 py-3 text-base text-white outline-none focus:border-accent/50 touch-manipulation"
          />
        </label>
      </div>

      <div className="mb-8 -mx-1 flex gap-2 overflow-x-auto px-1 pb-2 scrollbar-hide snap-x snap-mandatory">
        <button
          onClick={() => setActiveCategory(null)}
          className={`shrink-0 snap-start rounded-full border px-4 py-2.5 min-h-11 text-sm transition-colors touch-manipulation ${
            activeCategory === null
              ? "border-accent/40 bg-accent/10 text-accent"
              : "border-border text-muted hover:text-white"
          }`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.slug)}
            className={`shrink-0 snap-start rounded-full border px-4 py-2.5 min-h-11 text-sm transition-colors touch-manipulation ${
              activeCategory === cat.slug
                ? "border-accent/40 bg-accent/10 text-accent"
                : "border-border text-muted hover:text-white"
            }`}
          >
            {cat.icon} {cat.name}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((service) => (
          <article
            key={service.id}
            className="group flex flex-col rounded-2xl border border-border bg-surface p-4 sm:p-5 transition-all hover:border-accent/30 hover:shadow-[0_0_40px_rgba(124,58,237,0.12)]"
          >
            <div className="mb-3 flex items-start justify-between gap-2">
              <Badge>{service.category.name}</Badge>
              {service.vendor.verified && <Badge variant="success">Verified</Badge>}
            </div>
            <Link href={`/services/${service.id}`} className="block">
              <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-accent transition-colors">
                {service.title}
              </h3>
            </Link>
            <p className="text-sm text-muted leading-relaxed mb-4 flex-1 line-clamp-3">
              {service.description}
            </p>
            <div className="flex flex-col gap-3 pt-4 border-t border-border sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-lg font-semibold text-white">{formatCurrency(service.price)}</p>
                <p className="text-xs text-muted">
                  {service.durationMins} min · {service.vendor.businessName}
                </p>
              </div>
              <div className="flex gap-2">
                <Link
                  href={`/services/${service.id}`}
                  className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full border border-border px-4 text-sm text-white/80 hover:border-accent/40 sm:flex-none"
                >
                  Details
                </Link>
                <Button
                  onClick={() => setSelectedService(service)}
                  className="flex-1 rounded-full sm:flex-none"
                >
                  Book →
                </Button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="text-center text-muted py-12">No services match your search.</p>
      )}

      {selectedService && (
        <BookingModal service={selectedService} onClose={() => setSelectedService(null)} />
      )}
    </>
  );
}
