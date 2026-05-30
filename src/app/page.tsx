import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ServiceBrowser } from "@/components/ServiceBrowser";
import { prisma } from "@/lib/prisma";
import { getDefaultTenant } from "@/lib/tenant";

export const dynamic = "force-dynamic";

async function getMarketplaceData() {
  const tenant = await getDefaultTenant();
  if (!tenant) {
    return { services: [], categories: [] };
  }

  const [services, categories] = await Promise.all([
    prisma.service.findMany({
      where: { tenantId: tenant.id, active: true },
      include: { category: true, vendor: true },
      orderBy: { title: "asc" },
    }),
    prisma.category.findMany({
      where: { tenantId: tenant.id },
      orderBy: { name: "asc" },
    }),
  ]);

  return { services, categories };
}

export default async function HomePage() {
  const { services, categories } = await getMarketplaceData();

  return (
    <div className="min-h-screen grid-bg flex flex-col">
      <Navbar />

      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-border">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(124,58,237,0.18),transparent_55%)]" />
          <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-24 lg:py-28">
            <p className="mb-4 text-xs font-mono uppercase tracking-[0.25em] sm:tracking-[0.3em] text-accent">
              SaaS · Multi-Tenant · RBAC
            </p>
            <h1 className="max-w-3xl text-3xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Home services, booked in minutes.
            </h1>
            <p className="mt-4 sm:mt-6 max-w-2xl text-base sm:text-lg text-muted leading-relaxed">
              A mini Urban Company platform with role-based access. Customers browse and book,
              vendors manage their services, and admins oversee the entire marketplace.
            </p>
            <div className="mt-6 sm:mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="#services"
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-accent px-6 py-3 text-sm font-medium text-white hover:bg-accent/90 transition-colors glow-purple touch-manipulation"
              >
                Browse services
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-border px-6 py-3 text-sm text-white/80 hover:border-accent/40 hover:text-white transition-colors touch-manipulation"
              >
                Join as vendor
              </Link>
            </div>

            <div className="mt-10 sm:mt-12 grid gap-3 sm:gap-4 sm:grid-cols-3">
              {[
                { label: "Customers", desc: "Browse, book, track appointments" },
                { label: "Vendors", desc: "Manage services & incoming bookings" },
                { label: "Admins", desc: "Full visibility across the tenant" },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl border border-border bg-surface/60 p-4 sm:p-5">
                  <p className="font-semibold text-white">{item.label}</p>
                  <p className="mt-1 text-sm text-muted">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="services" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="mb-8 sm:mb-10">
            <p className="text-xs font-mono uppercase tracking-[0.3em] text-accent mb-2">
              Marketplace
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">Popular services</h2>
          </div>

          {services.length > 0 ? (
            <ServiceBrowser services={services} categories={categories} />
          ) : (
            <div className="rounded-2xl border border-dashed border-border p-8 sm:p-12 text-center">
              <p className="text-muted mb-4">No services yet. Seed the database to get started.</p>
              <code className="rounded-lg bg-surface px-3 py-1 text-sm text-accent">
                npm run db:seed
              </code>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
