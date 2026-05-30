import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serviceSchema } from "@/lib/validators";
import { getDefaultTenant } from "@/lib/tenant";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const categorySlug = searchParams.get("category");
  const search = searchParams.get("q")?.trim();
  const session = await auth();

  const tenant = await getDefaultTenant();
  if (!tenant) {
    return NextResponse.json({ error: "Tenant not found" }, { status: 404 });
  }

  const tenantId = session?.user?.tenantId ?? tenant.id;
  const isVendorOrAdmin =
    session?.user?.role === "VENDOR" || session?.user?.role === "ADMIN";

  let vendorId: string | undefined;
  if (session?.user?.role === "VENDOR") {
    const vendor = await prisma.vendorProfile.findUnique({
      where: { userId: session.user.id },
    });
    vendorId = vendor?.id;
  }

  const services = await prisma.service.findMany({
    where: {
      tenantId,
      ...(isVendorOrAdmin && session?.user?.role === "VENDOR" && vendorId
        ? { vendorId }
        : { active: true }),
      ...(categorySlug ? { category: { slug: categorySlug } } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: "insensitive" } },
              { description: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: {
      category: true,
      vendor: true,
    },
    orderBy: { title: "asc" },
  });

  const categories = await prisma.category.findMany({
    where: { tenantId },
    orderBy: { name: "asc" },
  });

  return NextResponse.json({ services, categories });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "VENDOR") {
    return NextResponse.json({ error: "Only vendors can create services" }, { status: 403 });
  }

  const vendor = await prisma.vendorProfile.findUnique({
    where: { userId: session.user.id },
  });

  if (!vendor) {
    return NextResponse.json({ error: "Vendor profile not found" }, { status: 404 });
  }

  const body = await request.json();
  const parsed = serviceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const category = await prisma.category.findFirst({
    where: { id: parsed.data.categoryId, tenantId: session.user.tenantId },
  });

  if (!category) {
    return NextResponse.json({ error: "Invalid category" }, { status: 400 });
  }

  const service = await prisma.service.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description,
      price: parsed.data.price,
      durationMins: parsed.data.durationMins,
      categoryId: category.id,
      vendorId: vendor.id,
      tenantId: session.user.tenantId,
      active: parsed.data.active ?? true,
    },
    include: { category: true, vendor: true },
  });

  return NextResponse.json(service, { status: 201 });
}
