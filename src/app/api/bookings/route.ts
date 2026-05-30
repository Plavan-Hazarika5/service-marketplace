import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { canTransitionStatus } from "@/lib/bookings";
import { prisma } from "@/lib/prisma";
import { bookingSchema, bookingStatusSchema } from "@/lib/validators";
import type { BookingStatus } from "@/lib/bookings";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { role, id, tenantId } = session.user;

  if (role === "CUSTOMER") {
    const bookings = await prisma.booking.findMany({
      where: { customerId: id, tenantId },
      include: {
        service: {
          include: {
            category: true,
            vendor: true,
          },
        },
      },
      orderBy: { scheduledAt: "desc" },
    });
    return NextResponse.json(bookings);
  }

  if (role === "VENDOR") {
    const vendor = await prisma.vendorProfile.findUnique({ where: { userId: id } });
    if (!vendor) return NextResponse.json([]);

    const bookings = await prisma.booking.findMany({
      where: { service: { vendorId: vendor.id }, tenantId },
      include: {
        service: { include: { category: true } },
        customer: { select: { id: true, name: true, email: true } },
      },
      orderBy: { scheduledAt: "desc" },
    });
    return NextResponse.json(bookings);
  }

  const bookings = await prisma.booking.findMany({
    where: { tenantId },
    include: {
      service: { include: { category: true, vendor: true } },
      customer: { select: { id: true, name: true, email: true } },
    },
    orderBy: { scheduledAt: "desc" },
  });
  return NextResponse.json(bookings);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "CUSTOMER") {
    return NextResponse.json({ error: "Only customers can book services" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = bookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const service = await prisma.service.findFirst({
    where: {
      id: parsed.data.serviceId,
      tenantId: session.user.tenantId,
      active: true,
    },
  });

  if (!service) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }

  const booking = await prisma.booking.create({
    data: {
      customerId: session.user.id,
      serviceId: service.id,
      tenantId: session.user.tenantId,
      scheduledAt: parsed.data.scheduledAt,
      address: parsed.data.address,
      notes: parsed.data.notes,
    },
    include: {
      service: { include: { category: true, vendor: true } },
    },
  });

  return NextResponse.json(booking, { status: 201 });
}

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { bookingId, status } = body as { bookingId?: string; status?: string };

  if (!bookingId || !status) {
    return NextResponse.json({ error: "bookingId and status required" }, { status: 400 });
  }

  const parsedStatus = bookingStatusSchema.safeParse(status);
  if (!parsedStatus.success) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const booking = await prisma.booking.findFirst({
    where: { id: bookingId, tenantId: session.user.tenantId },
    include: { service: { include: { vendor: true } } },
  });

  if (!booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  const { role, id } = session.user;
  const isVendorOwner =
    role === "VENDOR" && booking.service.vendor.userId === id;
  const isAdmin = role === "ADMIN";
  const isCustomerOwner = role === "CUSTOMER" && booking.customerId === id;

  if (!isAdmin && !isVendorOwner && !isCustomerOwner) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const currentStatus = booking.status as BookingStatus;
  const nextStatus = parsedStatus.data as BookingStatus;

  if (
    !canTransitionStatus(currentStatus, nextStatus, isAdmin ? "ADMIN" : role)
  ) {
    return NextResponse.json(
      { error: `Cannot change status from ${currentStatus} to ${nextStatus}` },
      { status: 400 },
    );
  }

  const updated = await prisma.booking.update({
    where: { id: bookingId },
    data: { status: nextStatus },
    include: {
      service: { include: { category: true, vendor: true } },
      customer: { select: { id: true, name: true, email: true } },
    },
  });

  return NextResponse.json(updated);
}
