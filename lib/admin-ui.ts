export type BtnVariant = "primary" | "secondary" | "success" | "danger";

const base =
  "inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-[10px] px-3.5 text-[13px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7ED03B]/50 disabled:cursor-not-allowed disabled:opacity-50";

const variants: Record<BtnVariant, string> = {
  primary: "bg-[#111111] text-white hover:bg-[#2a2a2a]",
  secondary: "border border-[#E5E7E4] bg-white text-[#171717] hover:bg-[#F7F8F6]",
  success: "bg-[#E6F6D3] text-[#2F6B0F] hover:bg-[#d7efbc]",
  danger: "border border-red-200 bg-white text-red-700 hover:bg-red-50",
};

export const btn = (variant: BtnVariant = "secondary", extra = "") =>
  `${base} ${variants[variant]} ${extra}`.trim();

const field =
  "w-full rounded-xl border border-[#E5E7E4] bg-white px-3.5 text-sm text-[#171717] outline-none transition placeholder:text-[#A3A3A3] focus:border-[#6DB52E] focus:ring-2 focus:ring-[#7ED03B]/25 disabled:cursor-not-allowed disabled:bg-[#F7F8F6] disabled:text-[#A3A3A3]";

export const ui = {
  card: "rounded-2xl border border-[#E5E7E4] bg-white",
  input: `h-10 ${field}`,
  select: `h-10 ${field}`,
  selectSm: `h-9 ${field} text-[13px]`,
  textarea: `${field} py-2.5`,
  label: "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#737373]",
  th: "px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#737373]",
  td: "px-4 py-4 align-middle",
};