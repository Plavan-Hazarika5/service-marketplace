import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const { name, email, password, role, businessName } = parsed.data;

    if (role === "VENDOR" && !businessName?.trim()) {
      return NextResponse.json(
        { error: { businessName: ["Business name is required for vendors"] } },
        { status: 400 },
      );
    }

    const existing = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existing) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    const tenant = await prisma.tenant.findFirst({
      where: { slug: "default" },
    });

    if (!tenant) {
      return NextResponse.json({ error: "Tenant not configured" }, { status: 500 });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        name,
        email: email.toLowerCase(),
        passwordHash,
        role,
        tenantId: tenant.id,
        ...(role === "VENDOR"
          ? {
              vendorProfile: {
                create: {
                  businessName: businessName!.trim(),
                  bio: "New vendor on the platform",
                },
              },
            }
          : {}),
      },
      select: { id: true, email: true, role: true },
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
