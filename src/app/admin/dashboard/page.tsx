import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AdminUserManager } from "@/components/AdminUserManager";
import { AdminBookingManager } from "@/components/AdminBookingManager";
import { AdminCategoryManager } from "@/components/AdminCategoryManager";
import { PageHeader, StatGrid, formatCurrency } from "@/components/ui";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") redirect("/login");

  const tenantId = session.user.tenantId;

  const [users, bookingCount, serviceCount, categoryCount, completedRevenue, bookings, categories] =
    await Promise.all([
      prisma.user.findMany({
        where: { tenantId },
        orderBy: { createdAt: "desc" },
        include: { vendorProfile: true },
      }),
      prisma.booking.count({ where: { tenantId } }),
      prisma.service.count({ where: { tenantId } }),
      prisma.category.count({ where: { tenantId } }),
      prisma.booking.findMany({
        where: { tenantId, status: "COMPLETED" },
        include: { service: { select: { price: true } } },
      }),
      prisma.booking.findMany({
        where: { tenantId },
        include: {
          service: { include: { category: true, vendor: true } },
          customer: { select: { name: true, email: true } },
        },
        orderBy: { scheduledAt: "desc" },
      }),
      prisma.category.findMany({
        where: { tenantId },
        orderBy: { name: "asc" },
        include: { _count: { select: { services: true } } },
      }),
    ]);

  const revenue = completedRevenue.reduce((sum, b) => sum + b.service.price, 0);

  const serializedBookings = bookings.map((b) => ({
    ...b,
    scheduledAt: b.scheduledAt.toISOString(),
    createdAt: b.createdAt.toISOString(),
    updatedAt: b.updatedAt.toISOString(),
  }));

  return (
    <div className="min-h-screen grid-bg flex flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <PageHeader
          eyebrow="Admin"
          title="Tenant overview"
          description="Full visibility across users, services, and bookings for this marketplace tenant."
        />

        <StatGrid
          stats={[
            { label: "Users", value: users.length },
            { label: "Vendors", value: users.filter((u) => u.role === "VENDOR").length },
            { label: "Services", value: serviceCount },
            { label: "Bookings", value: bookingCount },
            { label: "Revenue", value: formatCurrency(revenue) },
            { label: "Categories", value: categoryCount },
          ]}
        />

        <section className="mt-10 sm:mt-12">
          <h2 className="text-xl font-semibold text-white mb-4">All bookings</h2>
          <AdminBookingManager bookings={serializedBookings} />
        </section>

        <section className="mt-10 sm:mt-12">
          <h2 className="text-xl font-semibold text-white mb-4">User management</h2>
          <AdminUserManager users={users} />
        </section>

        <section className="mt-10 sm:mt-12">
          <h2 className="text-xl font-semibold text-white mb-4">Categories</h2>
          <AdminCategoryManager categories={categories} />
        </section>
      </main>
      <Footer />
    </div>
  );
}
