import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const service = await prisma.service.findUnique({
    where: { id },
    include: { category: true, vendor: true },
  });

  if (!service || !service.active) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }

  return NextResponse.json(service);
}

export async function PATCH(request: Request, context: RouteContext) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.service.findFirst({
    where: { id, tenantId: session.user.tenantId },
    include: { vendor: true },
  });

  if (!existing) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }

  const isOwner =
    session.user.role === "VENDOR" &&
    existing.vendor.userId === session.user.id;
  const isAdmin = session.user.role === "ADMIN";

  if (!isOwner && !isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = z
    .object({
      title: z.string().min(3).optional(),
      description: z.string().min(10).optional(),
      price: z.coerce.number().positive().optional(),
      durationMins: z.coerce.number().int().positive().optional(),
      categoryId: z.string().min(1).optional(),
      active: z.boolean().optional(),
    })
    .safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  if (parsed.data.categoryId) {
    const category = await prisma.category.findFirst({
      where: { id: parsed.data.categoryId, tenantId: session.user.tenantId },
    });
    if (!category) {
      return NextResponse.json({ error: "Invalid category" }, { status: 400 });
    }
  }

  const service = await prisma.service.update({
    where: { id },
    data: parsed.data,
    include: { category: true, vendor: true },
  });

  return NextResponse.json(service);
}

export async function DELETE(_request: Request, context: RouteContext) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.service.findFirst({
    where: { id, tenantId: session.user.tenantId },
    include: { vendor: true, bookings: { where: { status: { not: "CANCELLED" } } } },
  });

  if (!existing) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }

  const isOwner =
    session.user.role === "VENDOR" &&
    existing.vendor.userId === session.user.id;
  const isAdmin = session.user.role === "ADMIN";

  if (!isOwner && !isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (existing.bookings.length > 0) {
    await prisma.service.update({
      where: { id },
      data: { active: false },
    });
    return NextResponse.json({ deactivated: true });
  }

  await prisma.service.delete({ where: { id } });
  return NextResponse.json({ deleted: true });
}
