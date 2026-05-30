"use client";

import { useState } from "react";
import { Badge, Button, Card, ErrorMessage } from "@/components/ui";
import { ROLE_LABELS } from "@/lib/rbac";
import type { Role } from "@/generated/prisma/client";

type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  vendorProfile?: { businessName: string } | null;
};

export function AdminUserManager({ users: initialUsers }: { users: User[] }) {
  const [users, setUsers] = useState(initialUsers);
  const [error, setError] = useState("");

  async function updateRole(userId: string, role: Role) {
    setError("");
    const res = await fetch(`/api/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    if (!res.ok) {
      const data = await res.json();
      setError(typeof data.error === "string" ? data.error : "Could not update role");
      return;
    }
    const updated = await res.json();
    setUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
  }

  async function deleteUser(userId: string, name: string) {
    if (!confirm(`Delete user "${name}"? This cannot be undone.`)) return;
    setError("");
    const res = await fetch(`/api/users/${userId}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json();
      setError(typeof data.error === "string" ? data.error : "Could not delete user");
      return;
    }
    setUsers((prev) => prev.filter((u) => u.id !== userId));
  }

  return (
    <div className="space-y-3">
      <ErrorMessage message={error} />
      {users.map((user) => (
        <Card key={user.id}>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <p className="font-medium text-white">{user.name}</p>
              <p className="text-sm text-muted break-all">{user.email}</p>
              {user.vendorProfile && (
                <p className="text-xs text-muted mt-1">{user.vendorProfile.businessName}</p>
              )}
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <Badge>{ROLE_LABELS[user.role]}</Badge>
              <select
                value={user.role}
                onChange={(e) => updateRole(user.id, e.target.value as Role)}
                className="min-h-11 rounded-xl border border-border bg-surface-elevated px-3 text-sm text-white"
              >
                <option value="CUSTOMER">Customer</option>
                <option value="VENDOR">Vendor</option>
                <option value="ADMIN">Admin</option>
              </select>
              <Button variant="danger" onClick={() => deleteUser(user.id, user.name)}>
                Delete
              </Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
