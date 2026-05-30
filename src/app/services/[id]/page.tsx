import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ServiceDetailClient, ServiceDetailHeader } from "@/components/ServiceDetail";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const service = await prisma.service.findUnique({ where: { id } });
  return {
    title: service ? `${service.title} | ServiceMarket` : "Service | ServiceMarket",
    description: service?.description,
  };
}

export default async function ServiceDetailPage({ params }: PageProps) {
  const { id } = await params;

  const service = await prisma.service.findFirst({
    where: { id, active: true },
    include: { category: true, vendor: true },
  });

  if (!service) notFound();

  return (
    <div className="min-h-screen grid-bg flex flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <Link href="/#services" className="inline-flex min-h-11 items-center text-sm text-accent hover:underline">
          ← Back to services
        </Link>

        <article className="mt-6">
          <ServiceDetailHeader service={service} />
          <ServiceDetailClient service={service} />
        </article>
      </main>
      <Footer />
    </div>
  );
}
