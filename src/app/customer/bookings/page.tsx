import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BookingList } from "@/components/BookingList";
import { PageHeader } from "@/components/ui";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function CustomerBookingsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/customer/bookings");
  if (session.user.role !== "CUSTOMER" && session.user.role !== "ADMIN") {
    redirect("/");
  }

  return (
    <div className="min-h-screen grid-bg flex flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <Link
          href="/#services"
          className="inline-flex min-h-11 items-center text-sm text-accent hover:underline"
        >
          ← Browse services
        </Link>
        <PageHeader
          title="My bookings"
          description="Track and manage your scheduled services."
        />
        <BookingList />
      </main>
      <Footer />
    </div>
  );
}
