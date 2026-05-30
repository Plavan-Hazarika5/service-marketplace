"use client";

import { useEffect, useState } from "react";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorMessage,
  formatCurrency,
  Input,
  Select,
  Textarea,
} from "@/components/ui";

type Category = { id: string; name: string; slug: string; icon: string | null };
type Service = {
  id: string;
  title: string;
  description: string;
  price: number;
  durationMins: number;
  active: boolean;
  category: { id: string; name: string };
  bookings?: { id: string }[];
};

const emptyForm = {
  title: "",
  description: "",
  price: "",
  durationMins: "",
  categoryId: "",
};

export function VendorServiceManager() {
  const [services, setServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadData() {
    setError("");
    const res = await fetch("/api/services");
    if (!res.ok) {
      setError("Failed to load services");
      setLoading(false);
      return;
    }
    const data = await res.json();
    setServices(data.services);
    setCategories(data.categories);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  function startCreate() {
    setEditingId(null);
    setForm({
      ...emptyForm,
      categoryId: categories[0]?.id ?? "",
    });
    setShowForm(true);
  }

  function startEdit(service: Service) {
    setEditingId(service.id);
    setForm({
      title: service.title,
      description: service.description,
      price: String(service.price),
      durationMins: String(service.durationMins),
      categoryId: service.category.id,
    });
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      title: form.title,
      description: form.description,
      price: Number(form.price),
      durationMins: Number(form.durationMins),
      categoryId: form.categoryId,
    };

    const res = await fetch(editingId ? `/api/services/${editingId}` : "/api/services", {
      method: editingId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(typeof data.error === "string" ? data.error : "Could not save service");
      setSaving(false);
      return;
    }

    setShowForm(false);
    setForm(emptyForm);
    setEditingId(null);
    setSaving(false);
    loadData();
  }

  async function toggleActive(service: Service) {
    setError("");
    const res = await fetch(`/api/services/${service.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !service.active }),
    });
    if (!res.ok) {
      setError("Could not update service status");
      return;
    }
    loadData();
  }

  async function removeService(service: Service) {
    if (!confirm(`Remove "${service.title}"?`)) return;
    setError("");
    const res = await fetch(`/api/services/${service.id}`, { method: "DELETE" });
    if (!res.ok) {
      setError("Could not remove service");
      return;
    }
    loadData();
  }

  if (loading) return <p className="text-muted">Loading services...</p>;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl font-semibold text-white">Your services</h2>
        <Button onClick={startCreate} className="w-full sm:w-auto">
          + Add service
        </Button>
      </div>

      <ErrorMessage message={error} />

      {showForm && (
        <Card>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
            <Textarea
              label="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              required
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Price (INR)"
                type="number"
                min={1}
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                required
              />
              <Input
                label="Duration (minutes)"
                type="number"
                min={15}
                step={15}
                value={form.durationMins}
                onChange={(e) => setForm({ ...form, durationMins: e.target.value })}
                required
              />
            </div>
            <Select
              label="Category"
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              required
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.icon} {cat.name}
                </option>
              ))}
            </Select>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button type="submit" disabled={saving} className="flex-1">
                {saving ? "Saving..." : editingId ? "Update service" : "Create service"}
              </Button>
              <Button type="button" variant="secondary" onClick={() => setShowForm(false)} className="flex-1">
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      {services.length === 0 ? (
        <EmptyState title="No services yet" description="Add your first service to start receiving bookings." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {services.map((service) => (
            <Card key={service.id}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap gap-2 mb-2">
                    <Badge>{service.category.name}</Badge>
                    {!service.active && <Badge variant="danger">Inactive</Badge>}
                  </div>
                  <p className="font-medium text-white">{service.title}</p>
                  <p className="text-sm text-muted mt-1 line-clamp-2">{service.description}</p>
                  <p className="text-sm text-muted mt-2">
                    {formatCurrency(service.price)} · {service.durationMins} min
                  </p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button variant="secondary" onClick={() => startEdit(service)} className="flex-1 sm:flex-none">
                  Edit
                </Button>
                <Button variant="secondary" onClick={() => toggleActive(service)} className="flex-1 sm:flex-none">
                  {service.active ? "Deactivate" : "Activate"}
                </Button>
                <Button variant="danger" onClick={() => removeService(service)} className="flex-1 sm:flex-none">
                  Remove
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
