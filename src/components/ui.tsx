// Small, reusable building blocks so every page looks the same
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { ChevronLeft, ChevronRight, CircleAlert, CircleCheck } from "lucide-react";
import type { PageMeta } from "@/lib/types";

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:cursor-not-allowed disabled:opacity-50";

export const buttonStyles = {
  primary: `${buttonBase} bg-brand-600 text-white hover:bg-brand-700`,
  secondary: `${buttonBase} border border-line bg-white text-ink hover:bg-paper`,
  danger: `${buttonBase} border border-red-200 bg-white text-red-700 hover:bg-red-50`,
  link: "text-sm font-medium text-brand-600 hover:text-brand-700 hover:underline",
};

const fieldStyle =
  "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink placeholder:text-muted/70 focus:border-brand-600 focus:outline-none focus:ring-3 focus:ring-brand-100";

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${fieldStyle} ${props.className ?? ""}`} />;
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`${fieldStyle} ${props.className ?? ""}`} />;
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`${fieldStyle} ${props.className ?? ""}`} />;
}

// A label, the input inside it, and an error message underneath
export function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-ink">{label}</span>
      <span className="mt-1.5 block">{children}</span>
      {error && <span className="mt-1.5 block text-sm text-red-700">{error}</span>}
    </label>
  );
}

export function PageHeader({
  title,
  description,
  meta,
  leading,
  action,
}: {
  title: string;
  description?: string;
  meta?: ReactNode; // small chips or details under the title
  leading?: ReactNode; // for example an avatar
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
      <div className="flex min-w-0 items-center gap-4">
        {leading}
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight md:text-[1.75rem]">{title}</h1>
          {description && <p className="mt-1 text-muted">{description}</p>}
          {meta && <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-muted">{meta}</div>}
        </div>
      </div>
      {action && <div className="flex flex-wrap gap-2">{action}</div>}
    </div>
  );
}

// A white panel with an optional heading and an optional action on the right
export function Card({ title, action, children }: { title?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-line bg-white">
      {title && (
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <h2 className="font-semibold">{title}</h2>
          {action}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function ErrorMessage({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
      {message}
    </p>
  );
}

export function SuccessMessage({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p role="status" className="flex items-start gap-2 rounded-lg border border-brand-100 bg-brand-50 px-3 py-2 text-sm text-brand-700">
      <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
      {message}
    </p>
  );
}

const badgeStyles: Record<string, { box: string; dot: string }> = {
  ACTIVE: { box: "bg-brand-50 text-brand-700", dot: "bg-brand-600" },
  INACTIVE: { box: "bg-gray-100 text-gray-600", dot: "bg-gray-400" },
  GRADUATED: { box: "bg-indigo-50 text-indigo-700", dot: "bg-indigo-500" },
  ARCHIVED: { box: "bg-marigold-100 text-marigold-700", dot: "bg-marigold-400" },
};

export function StatusBadge({ status }: { status: string }) {
  const style = badgeStyles[status] ?? badgeStyles.INACTIVE;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${style.box}`}>
      <span className={`size-1.5 rounded-full ${style.dot}`} aria-hidden />
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  );
}

// A course code such as CS101, shown as a small chip
export function CodeChip({ code }: { code: string }) {
  return (
    <span className="inline-block rounded-md bg-brand-50 px-1.5 py-0.5 text-xs font-semibold tracking-wide text-brand-700">
      {code}
    </span>
  );
}

// A student number such as STU0001
export function IdText({ children }: { children: ReactNode }) {
  return <span className="font-medium tabular-nums text-muted">{children}</span>;
}

const avatarColors = [
  "bg-[#ddefea] text-[#0f5e55]",
  "bg-[#fcebcf] text-[#8a5a12]",
  "bg-[#e3e8f7] text-[#33468f]",
  "bg-[#f6e1e4] text-[#8e2f3f]",
  "bg-[#e6f0dc] text-[#3f6420]",
  "bg-[#efe6f6] text-[#5e3a82]",
];

// Initials in a coloured circle. The colour always stays the same for the same name.
export function Avatar({ name, size = "md" }: { name: string; size?: "sm" | "md" | "lg" }) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  const sizes = { sm: "size-8 text-xs", md: "size-9 text-sm", lg: "size-14 text-lg" };

  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full font-semibold ${sizes[size]} ${avatarColors[hash % avatarColors.length]}`}
    >
      {initials}
    </span>
  );
}

// How full a course is: a bar plus "12 / 30". Turns marigold when nearly full.
export function CapacityMeter({ taken, capacity }: { taken: number; capacity: number }) {
  const percent = capacity > 0 ? Math.min(100, Math.round((taken / capacity) * 100)) : 0;
  const color = percent >= 100 ? "bg-red-700" : percent >= 80 ? "bg-marigold-400" : "bg-brand-600";

  return (
    <div className="flex min-w-32 items-center gap-3">
      <div className="h-1.5 flex-1 rounded-full bg-paper" role="presentation">
        <div className={`h-1.5 rounded-full ${color}`} style={{ width: `${percent}%` }} />
      </div>
      <span className="text-sm whitespace-nowrap tabular-nums text-muted">
        {taken} / {capacity}
      </span>
    </div>
  );
}

export function EmptyState({ icon, title, children }: { icon: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <span className="mb-3 flex size-11 items-center justify-center rounded-full bg-paper text-muted">{icon}</span>
      <p className="font-medium">{title}</p>
      {children && <div className="mt-1 text-sm text-muted">{children}</div>}
    </div>
  );
}

export function Pagination({ meta, onPageChange }: { meta: PageMeta; onPageChange: (page: number) => void }) {
  const from = meta.total === 0 ? 0 : (meta.page - 1) * meta.pageSize + 1;
  const to = Math.min(meta.page * meta.pageSize, meta.total);

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
      <span>{meta.total === 0 ? "No results" : `Showing ${from} to ${to} of ${meta.total}`}</span>
      <div className="flex items-center gap-2">
        <button
          className={buttonStyles.secondary}
          disabled={meta.page <= 1}
          onClick={() => onPageChange(meta.page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft className="size-4" aria-hidden />
        </button>
        <span className="px-1 tabular-nums">
          Page {meta.page} of {meta.totalPages}
        </span>
        <button
          className={buttonStyles.secondary}
          disabled={meta.page >= meta.totalPages}
          onClick={() => onPageChange(meta.page + 1)}
          aria-label="Next page"
        >
          <ChevronRight className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}

// Table styles shared by the list pages
export const tableStyles = {
  wrapper: "overflow-x-auto rounded-xl border border-line bg-white",
  table: "min-w-full text-left text-sm",
  head: "border-b border-line bg-paper/60 text-xs font-medium text-muted",
  th: "px-4 py-3 font-medium",
  row: "border-b border-line last:border-b-0 hover:bg-paper/50",
  td: "px-4 py-3",
};
