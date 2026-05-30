import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { VendorBookingManager } from "@/components/VendorBookingManager";
import { VendorServiceManager } from "@/components/VendorServiceManager";
import { PageHeader, StatGrid, formatCurrency } from "@/components/ui";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function VendorDashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "VENDOR" && session.user.role !== "ADMIN") {
    redirect("/");
  }

  const vendor = await prisma.vendorProfile.findUnique({
    where: { userId: session.user.id },
    include: {
      services: {
        include: { bookings: true },
      },
    },
  });

  if (!vendor && session.user.role === "VENDOR") {
    redirect("/register");
  }

  const totalBookings =
    vendor?.services.reduce((sum, s) => sum + s.bookings.length, 0) ?? 0;
  const activeServices = vendor?.services.filter((s) => s.active).length ?? 0;
  const revenue =
    vendor?.services.reduce(
      (sum, s) =>
        sum + s.bookings.filter((b) => b.status === "COMPLETED").length * s.price,
      0,
    ) ?? 0;

  return (
    <div className="min-h-screen grid-bg flex flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <PageHeader
          eyebrow="Vendor"
          title={vendor?.businessName ?? "Dashboard"}
          description="Manage your services and respond to customer bookings."
        />

        <StatGrid
          stats={[
            { label: "Active services", value: activeServices },
            { label: "Total bookings", value: totalBookings },
            { label: "Completed revenue", value: formatCurrency(revenue) },
          ]}
        />

        <section className="mt-10 sm:mt-12">
          <VendorServiceManager />
        </section>

        <section className="mt-10 sm:mt-12">
          <h2 className="text-xl font-semibold text-white mb-4">Incoming bookings</h2>
          <VendorBookingManager />
        </section>
      </main>
      <Footer />
    </div>
  );
}
