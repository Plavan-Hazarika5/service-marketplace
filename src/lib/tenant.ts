import { prisma } from "@/lib/prisma";

export async function getDefaultTenant() {
  return prisma.tenant.findFirst({ where: { slug: "default" } });
}
