import type { Role } from "@/generated/prisma/client";

export type BookingStatus =
  | "PENDING"
  | "CONFIRMED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export const ALLOWED_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

export function getAllowedNextStatuses(
  current: BookingStatus,
  role: Role,
): BookingStatus[] {
  const transitions = ALLOWED_TRANSITIONS[current] ?? [];

  if (role === "CUSTOMER") {
    return transitions.filter((s) => s === "CANCELLED");
  }

  if (role === "VENDOR" || role === "ADMIN") {
    return transitions;
  }

  return [];
}

export function canTransitionStatus(
  current: BookingStatus,
  next: BookingStatus,
  role: Role,
): boolean {
  return getAllowedNextStatuses(current, role).includes(next);
}
