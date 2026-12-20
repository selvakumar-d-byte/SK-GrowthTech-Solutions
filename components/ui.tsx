import { ui } from "@/lib/admin-ui";

export function initials(name?: string | null) {
  const parts = (name ?? "").split(" ").filter(Boolean).slice(0, 2);
  return parts.map((w) => w[0]).join("").toUpperCase() || "?";
}

export function Avatar({ name, size = "md" }: { name?: string | null; size?: "sm" | "md" | "lg" }) {
  const s = size === "lg" ? "h-14 w-14 text-lg" : size === "sm" ? "h-8 w-8 text-xs" : "h-10 w-10 text-sm";
  return (
    <div className={`flex shrink-0 items-center justify-center rounded-full bg-[#111] font-bold text-[#7ED03B] ${s}`}>
      {initials(name)}
    </div>
  );
}

const tones: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  approved: "bg-[#E6F6D3] text-[#2F6B0F] ring-[#C5E8A0]",
  verified: "bg-[#E6F6D3] text-[#2F6B0F] ring-[#C5E8A0]",
  rejected: "bg-red-50 text-red-700 ring-red-200",
  unpaid: "bg-[#F3F4F1] text-[#525252] ring-[#E5E7E4]",
  submitted: "bg-blue-50 text-blue-700 ring-blue-200",
  locked: "bg-[#F3F4F1] text-[#737373] ring-[#E5E7E4]",
  neutral: "bg-[#F3F4F1] text-[#525252] ring-[#E5E7E4]",
};

export const paymentLabel: Record<string, string> = {
  unpaid: "Unpaid",
  submitted: "Proof sent",
  verified: "Paid",
};

export function Pill({ tone, children }: { tone: string; children: React.ReactNode }) {
  return (
    <span
      className={`inline-flex h-6 items-center whitespace-nowrap rounded-full px-2.5 text-xs font-semibold capitalize ring-1 ring-inset ${
        tones[tone] ?? tones.neutral
      }`}
    >
      {children}
    </span>
  );
}

export function StatCard({
  label,
  value,
  hint,
  tone = "default",
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
  tone?: "default" | "green";
}) {
  const green = tone === "green";
  return (
    <div
      className={`flex h-full min-h-[108px] flex-col justify-between rounded-2xl border p-5 ${
        green ? "border-[#C5E8A0] bg-[#F4FBEA]" : "border-[#E5E7E4] bg-white"
      }`}
    >
      <div className="text-[13px] font-medium text-[#737373]">{label}</div>
      <div>
        <div className={`text-[30px] font-extrabold leading-none tracking-tight ${green ? "text-[#2F6B0F]" : "text-[#171717]"}`}>
          {value}
        </div>
        {hint && <div className="mt-1.5 text-xs text-[#737373]">{hint}</div>}
      </div>
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-[26px] font-extrabold leading-tight tracking-tight text-[#171717] sm:text-[30px]">{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-2xl text-sm text-[#737373]">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`${ui.card} ${className}`}>{children}</div>;
}

export function SectionHeader({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-lg font-bold text-[#171717]">{title}</h2>
        {description && <p className="mt-0.5 text-sm text-[#737373]">{description}</p>}
      </div>
      {children}
    </div>
  );
}

const alertTones = {
  info: "border-blue-200 bg-blue-50 text-blue-800",
  success: "border-[#C5E8A0] bg-[#F4FBEA] text-[#2F6B0F]",
  warning: "border-amber-200 bg-amber-50 text-amber-800",
  error: "border-red-200 bg-red-50 text-red-700",
};

export function Alert({
  tone = "info",
  children,
}: {
  tone?: keyof typeof alertTones;
  children: React.ReactNode;
}) {
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`rounded-xl border px-4 py-3 text-sm ${alertTones[tone]}`}>
      {children}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F3F4F1] text-[#A3A3A3]">
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M4 7l2-3h12l2 3v12a1 1 0 01-1 1H5a1 1 0 01-1-1V7z" />
          <path d="M4 7h16M9 12h6" />
        </svg>
      </div>
      <h3 className="mt-4 font-bold text-[#171717]">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-[#737373]">{description}</p>}
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}

export function ProgressBar({ value, max, className = "" }: { value: number; max: number; className?: string }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div
      className={`h-2 overflow-hidden rounded-full bg-[#EEF0EC] ${className}`}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
    >
      <div className="h-full rounded-full bg-[#7ED03B] transition-all" style={{ width: `${pct}%` }} />
    </div>
  );
}