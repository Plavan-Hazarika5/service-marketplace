import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  const passwordHash = await bcrypt.hash("password123", 12);

  const tenant = await prisma.tenant.upsert({
    where: { slug: "default" },
    update: {},
    create: {
      name: "ServiceMarket India",
      slug: "default",
    },
  });

  const categories = await Promise.all(
    [
      { name: "Home Cleaning", slug: "cleaning", icon: "🧹" },
      { name: "Salon & Spa", slug: "salon", icon: "💇" },
      { name: "Repairs", slug: "repairs", icon: "🔧" },
      { name: "Appliance Care", slug: "appliance", icon: "❄️" },
    ].map((cat) =>
      prisma.category.upsert({
        where: { tenantId_slug: { tenantId: tenant.id, slug: cat.slug } },
        update: {},
        create: { ...cat, tenantId: tenant.id },
      }),
    ),
  );

  const admin = await prisma.user.upsert({
    where: { email: "admin@demo.com" },
    update: {},
    create: {
      name: "Platform Admin",
      email: "admin@demo.com",
      passwordHash,
      role: "ADMIN",
      tenantId: tenant.id,
    },
  });

  const vendorUser = await prisma.user.upsert({
    where: { email: "vendor@demo.com" },
    update: {},
    create: {
      name: "Priya Sharma",
      email: "vendor@demo.com",
      passwordHash,
      role: "VENDOR",
      tenantId: tenant.id,
      vendorProfile: {
        create: {
          businessName: "SparkClean Pro",
          bio: "Professional home cleaning with eco-friendly products.",
          verified: true,
        },
      },
    },
    include: { vendorProfile: true },
  });

  let vendorProfile = vendorUser.vendorProfile;
  if (!vendorProfile) {
    vendorProfile = await prisma.vendorProfile.create({
      data: {
        userId: vendorUser.id,
        businessName: "SparkClean Pro",
        bio: "Professional home cleaning with eco-friendly products.",
        verified: true,
      },
    });
  }

  await prisma.user.upsert({
    where: { email: "customer@demo.com" },
    update: {},
    create: {
      name: "Rahul Verma",
      email: "customer@demo.com",
      passwordHash,
      role: "CUSTOMER",
      tenantId: tenant.id,
    },
  });

  const services = [
    {
      title: "Deep Home Cleaning",
      description: "Full home deep clean including kitchen, bathrooms, and living areas.",
      price: 2499,
      durationMins: 180,
      categorySlug: "cleaning",
    },
    {
      title: "Bathroom Sanitization",
      description: "Anti-bacterial bathroom cleaning with tile scrubbing and fixture polish.",
      price: 899,
      durationMins: 90,
      categorySlug: "cleaning",
    },
    {
      title: "Women's Haircut & Styling",
      description: "Salon-grade haircut and blow dry at your doorstep.",
      price: 699,
      durationMins: 60,
      categorySlug: "salon",
    },
    {
      title: "AC Service & Repair",
      description: "Complete AC servicing, gas check, and filter cleaning.",
      price: 599,
      durationMins: 75,
      categorySlug: "appliance",
    },
    {
      title: "Plumbing Fix",
      description: "Leak repair, tap replacement, and blockage removal.",
      price: 399,
      durationMins: 60,
      categorySlug: "repairs",
    },
    {
      title: "Sofa Shampooing",
      description: "Fabric-safe shampooing for 5-seater sofa with stain treatment.",
      price: 1299,
      durationMins: 120,
      categorySlug: "cleaning",
    },
  ];

  for (const service of services) {
    const category = categories.find((c) => c.slug === service.categorySlug)!;
    const existing = await prisma.service.findFirst({
      where: { tenantId: tenant.id, title: service.title },
    });

    if (!existing) {
      await prisma.service.create({
        data: {
          title: service.title,
          description: service.description,
          price: service.price,
          durationMins: service.durationMins,
          categoryId: category.id,
          vendorId: vendorProfile.id,
          tenantId: tenant.id,
        },
      });
    }
  }

  console.log("Seed complete");
  console.log({
    tenant: tenant.slug,
    admin: admin.email,
    vendor: vendorUser.email,
    customer: "customer@demo.com",
    password: "password123",
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
