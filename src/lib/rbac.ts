import { Role } from "@/generated/prisma/client";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
  tenantId: string;
};

export const ROLE_HOME: Record<Role, string> = {
  CUSTOMER: "/",
  VENDOR: "/vendor/dashboard",
  ADMIN: "/admin/dashboard",
};

export const ROLE_LABELS: Record<Role, string> = {
  CUSTOMER: "Customer",
  VENDOR: "Vendor",
  ADMIN: "Admin",
};

export function canAccessRoute(role: Role, pathname: string): boolean {
  if (pathname.startsWith("/admin")) return role === "ADMIN";
  if (pathname.startsWith("/vendor")) return role === "VENDOR" || role === "ADMIN";
  if (pathname.startsWith("/customer")) return role === "CUSTOMER" || role === "ADMIN";
  return true;
}

export function isAdmin(role: Role) {
  return role === "ADMIN";
}

export function isVendor(role: Role) {
  return role === "VENDOR" || role === "ADMIN";
}
