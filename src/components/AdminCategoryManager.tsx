"use client";

import { useState } from "react";
import { Button, Card, ErrorMessage, Input } from "@/components/ui";

type Category = {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  _count?: { services: number };
};

export function AdminCategoryManager({ categories: initial }: { categories: Category[] }) {
  const [categories, setCategories] = useState(initial);
  const [form, setForm] = useState({ name: "", slug: "", icon: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        slug: form.slug.toLowerCase().replace(/\s+/g, "-"),
        icon: form.icon || undefined,
      }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(typeof data.error === "string" ? data.error : "Could not create category");
      setSaving(false);
      return;
    }

    const category = await res.json();
    setCategories((prev) => [...prev, { ...category, _count: { services: 0 } }]);
    setForm({ name: "", slug: "", icon: "" });
    setSaving(false);
  }

  return (
    <div className="space-y-4">
      <Card>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <Input
              label="Name"
              value={form.name}
              onChange={(e) =>
                setForm({
                  ...form,
                  name: e.target.value,
                  slug: e.target.value.toLowerCase().replace(/\s+/g, "-"),
                })
              }
              required
            />
            <Input
              label="Slug"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              required
            />
            <Input
              label="Icon (emoji)"
              value={form.icon}
              onChange={(e) => setForm({ ...form, icon: e.target.value })}
              placeholder="🧹"
            />
          </div>
          <ErrorMessage message={error} />
          <Button type="submit" disabled={saving}>
            {saving ? "Adding..." : "Add category"}
          </Button>
        </form>
      </Card>

      <div className="grid gap-2 sm:grid-cols-2">
        {categories.map((cat) => (
          <Card key={cat.id}>
            <p className="font-medium text-white">
              {cat.icon} {cat.name}
            </p>
            <p className="text-sm text-muted mt-1">
              {cat.slug} · {cat._count?.services ?? 0} services
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}
