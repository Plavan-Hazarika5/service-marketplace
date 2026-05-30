import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["CUSTOMER", "VENDOR"]),
  businessName: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const bookingSchema = z.object({
  serviceId: z.string().min(1),
  scheduledAt: z.coerce
    .date()
    .refine((date) => date > new Date(), "Please choose a future date and time"),
  address: z.string().min(5, "Address is required"),
  notes: z.string().optional(),
});

export const bookingStatusSchema = z.enum([
  "PENDING",
  "CONFIRMED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
]);

export const serviceSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  price: z.coerce.number().positive("Price must be positive"),
  durationMins: z.coerce.number().int().positive("Duration must be positive"),
  categoryId: z.string().min(1),
  active: z.boolean().optional(),
});

export const updateUserRoleSchema = z.object({
  role: z.enum(["CUSTOMER", "VENDOR", "ADMIN"]),
});

export const categorySchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric"),
  icon: z.string().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type BookingInput = z.infer<typeof bookingSchema>;
export type ServiceInput = z.infer<typeof serviceSchema>;
