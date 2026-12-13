export function fmtDeadline(d: string) {
  const dt = new Date(d);
  const date = dt
    .toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Kolkata" })
    .replaceAll("/", "-");
  const time = dt.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  });
  return `${date} ${time}`;
}

export type TaskState = "locked" | "pending" | "submitted" | "reviewed" | "changes" | "missed";

export const stateLabel: Record<TaskState, string> = {
  locked: "Locked",
  pending: "Pending",
  submitted: "Submitted",
  reviewed: "Reviewed",
  changes: "Needs changes",
  missed: "Missed",
};

export const stateStyle: Record<TaskState, string> = {
  locked: "border-gray-200 bg-gray-50 text-gray-500",
  pending: "border-sky-200 bg-sky-50 text-sky-700",
  submitted: "border-[#7ed03b] bg-[#e6f6d3] text-[#2f6b0f]",
  reviewed: "border-amber-300 bg-amber-50 text-amber-700",
  changes: "border-red-200 bg-red-50 text-red-700",
  missed: "border-gray-200 bg-gray-100 text-gray-500",
};

export function getState(unlock: any, latest: any): TaskState {
  if (!unlock) return "locked";
  if (latest?.status === "approved") return "reviewed";
  if (latest?.status === "submitted") return "submitted";
  const passed = unlock.deadline && new Date(unlock.deadline) < new Date();
  if (passed) return "missed";
  if (latest?.status === "rejected") return "changes";
  return "pending";
}

export function fmtLong(d: string) {
  const dt = new Date(d);
  const date = dt.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
  const time = dt.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  });
  return `${date}, ${time}`;
}

export function hostOf(url: string | null) {
  try {
    return new URL(url ?? "").hostname.replace(/^www\./, "");
  } catch {
    return url ?? "";
  }
}