"use server";

import { signOut } from "@/lib/auth";

export async function signOutAction() {
  await signOut({ redirectTo: "/" });
}

export async function signOutForVendorRegistration() {
  await signOut({ redirectTo: "/register?role=VENDOR" });
}
