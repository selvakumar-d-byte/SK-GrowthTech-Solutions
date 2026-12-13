export function initials(name?: string | null) {
  const parts = (name ?? "").split(" ").filter(Boolean).slice(0, 2);
  return parts.map((w) => w[0]).join("").toUpperCase() || "?";
}

export function Avatar({ name, size = "md" }: { name?: string | null; size?: "sm" | "md" | "lg" }) {
  const s =
    size === "lg" ? "h-14 w-14 text-lg" : size === "sm" ? "h-8 w-8 text-xs" : "h-10 w-10 text-sm";
  return (
    <div className={`flex shrink-0 items-center justify-center rounded-full bg-[#111] font-bold text-[#7ed03b] ${s}`}>
      {initials(name)}
    </div>
  );
}

const tones: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  approved: "bg-[#e6f6d3] text-[#2f6b0f] ring-[#c5e8a0]",
  verified: "bg-[#e6f6d3] text-[#2f6b0f] ring-[#c5e8a0]",
  rejected: "bg-red-50 text-red-700 ring-red-200",
  unpaid: "bg-gray-100 text-gray-600 ring-gray-200",
  submitted: "bg-blue-50 text-blue-700 ring-blue-200",
};

export const paymentLabel: Record<string, string> = {
  unpaid: "Unpaid",
  submitted: "Proof sent",
  verified: "Paid",
};

export function Pill({ tone, children }: { tone: string; children: React.ReactNode }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${
        tones[tone] ?? tones.unpaid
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
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5">
      <div className="text-sm font-medium text-gray-500">{label}</div>
      <div className="mt-2 text-3xl font-extrabold tracking-tight">{value}</div>
      {hint && <div className="mt-1 text-xs text-gray-500">{hint}</div>}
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
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-gray-600">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}