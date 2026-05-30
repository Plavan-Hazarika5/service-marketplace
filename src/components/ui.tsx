import { ReactNode } from "react";

export function Badge({
  children,
  variant = "default",
}: {
  children: ReactNode;
  variant?: "default" | "success" | "warning" | "danger";
}) {
  const styles = {
    default: "bg-accent/10 text-accent border-accent/20",
    success: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    warning: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    danger: "bg-rose-500/10 text-rose-400 border-rose-500/20",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[variant]}`}
    >
      {children}
    </span>
  );
}

export function statusVariant(status: string): "default" | "success" | "warning" | "danger" {
  switch (status) {
    case "COMPLETED":
      return "success";
    case "CONFIRMED":
    case "IN_PROGRESS":
      return "warning";
    case "CANCELLED":
      return "danger";
    default:
      return "default";
  }
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}

export function formatStatus(status: string) {
  return status.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());
}

const inputClass =
  "mt-1.5 w-full min-h-11 rounded-xl border border-border bg-surface-elevated px-4 py-3 text-base text-white outline-none focus:border-accent/50 touch-manipulation";

export function Input({
  label,
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="block">
      <span className="text-sm text-muted">{label}</span>
      <input className={`${inputClass} ${className}`} {...props} />
    </label>
  );
}

export function Textarea({
  label,
  className = "",
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  return (
    <label className="block">
      <span className="text-sm text-muted">{label}</span>
      <textarea className={`${inputClass} resize-none ${className}`} {...props} />
    </label>
  );
}

export function Select({
  label,
  children,
  className = "",
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string }) {
  return (
    <label className="block">
      <span className="text-sm text-muted">{label}</span>
      <select className={`${inputClass} ${className}`} {...props}>
        {children}
      </select>
    </label>
  );
}

export function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "ghost";
}) {
  const styles = {
    primary: "bg-accent text-white hover:bg-accent/90 glow-purple",
    secondary: "border border-border bg-surface text-white/80 hover:border-accent/40 hover:text-white",
    danger: "border border-rose-500/30 text-rose-400 hover:bg-rose-500/10",
    ghost: "text-muted hover:text-white",
  };

  return (
    <button
      className={`inline-flex min-h-11 items-center justify-center rounded-xl px-4 py-2.5 text-sm font-medium transition-colors disabled:opacity-60 touch-manipulation ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-2xl border border-border bg-surface p-4 sm:p-5 ${className}`}>
      {children}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-border p-8 sm:p-10 text-center">
      <p className="font-medium text-white">{title}</p>
      {description && <p className="mt-2 text-sm text-muted">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorMessage({ message }: { message: string }) {
  if (!message) return null;
  return <p className="text-sm text-rose-400">{message}</p>;
}

export function PageHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-8 sm:mb-10">
      {eyebrow && (
        <p className="text-xs font-mono uppercase tracking-[0.3em] text-accent mb-2">{eyebrow}</p>
      )}
      <h1 className="text-2xl sm:text-3xl font-bold text-white">{title}</h1>
      {description && <p className="mt-2 text-sm sm:text-base text-muted">{description}</p>}
    </div>
  );
}

export function StatGrid({
  stats,
}: {
  stats: { label: string; value: string | number }[];
}) {
  return (
    <div className="grid gap-3 sm:gap-4 grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
      {stats.map((item) => (
        <Card key={item.label}>
          <p className="text-xs sm:text-sm text-muted">{item.label}</p>
          <p className="mt-1 text-xl sm:text-2xl font-bold text-white">{item.value}</p>
        </Card>
      ))}
    </div>
  );
}
