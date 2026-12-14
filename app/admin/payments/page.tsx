import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import CopyButton from "@/components/CopyButton";
import { Avatar, PageHeader, Pill, StatCard } from "@/components/ui";
import { verifyPayment, rejectPayment } from "@/app/admin/payment-actions";
import { paymentRef } from "@/lib/upi";

const tabs = [
  ["submitted", "To verify"],
  ["verified", "Verified"],
  ["rejected", "Rejected"],
  ["all", "All"],
] as const;

const label: Record<string, string> = { submitted: "To verify", verified: "Verified", rejected: "Rejected" };

const fmt = (d?: string | null) =>
  d
    ? new Date(d).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })
    : "-";

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const { status = "submitted", q = "" } = await searchParams;
  const supabase = await createClient();

  const { data } = await supabase
    .from("payments")
    .select(
      "id, utr, amount, status, reject_reason, submitted_at, reviewed_at, applications(id, profiles(full_name, phone), internships(title))"
    )
    .order("submitted_at", { ascending: false })
    .limit(1000);

  const all: any[] = data ?? [];
  const count = (s: string) => (s === "all" ? all.length : all.filter((p) => p.status === s).length);
  const total = all.filter((p) => p.status === "verified").reduce((n, p) => n + p.amount, 0);

  const needle = q.trim().toLowerCase();
  const list = all.filter((p) => {
    if (status !== "all" && p.status !== status) return false;
    if (!needle) return true;
    const hay = `${p.utr} ${p.applications?.profiles?.full_name ?? ""} ${p.applications?.profiles?.phone ?? ""}`.toLowerCase();
    return hay.includes(needle);
  });

  const tabHref = (key: string) => `/admin/payments?status=${key}${q ? `&q=${encodeURIComponent(q)}` : ""}`;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments"
        subtitle="Check each UTR in your bank app (amount and UTR must match), then verify or reject."
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="To verify" value={count("submitted")} hint={count("submitted") ? "Needs your check" : "All caught up"} />
        <StatCard label="Verified" value={count("verified")} />
        <StatCard label="Rejected" value={count("rejected")} />
        <StatCard label="Verified amount" value={`₹${total.toLocaleString("en-IN")}`} />
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 p-4">
          <div className="flex flex-wrap gap-2">
            {tabs.map(([key, text]) => (
              <Link
                key={key}
                href={tabHref(key)}
                className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                  status === key ? "bg-[#111] text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {text} <span className="opacity-60">{count(key)}</span>
              </Link>
            ))}
          </div>
          <form action="/admin/payments" className="flex gap-2">
            <input type="hidden" name="status" value={status} />
            <input
              name="q"
              defaultValue={q}
              placeholder="Search UTR, name or phone"
              className="w-60 max-w-full rounded-xl border border-gray-300 px-4 py-2 text-sm outline-none focus:border-[#6db52e]"
            />
            <button className="rounded-xl bg-[#111] px-4 py-2 text-sm font-semibold text-white">Search</button>
          </form>
        </div>

        {list.length === 0 ? (
          <div className="px-6 py-16 text-center text-gray-500">No payments in this view.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Student</th>
                  <th className="px-5 py-3 font-semibold">Internship</th>
                  <th className="px-5 py-3 font-semibold">UTR</th>
                  <th className="px-5 py-3 font-semibold">Amount</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {list.map((p) => {
                  const a = p.applications;
                  return (
                    <tr key={p.id} className="border-t border-gray-100 align-top">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar name={a?.profiles?.full_name} />
                          <div className="min-w-0">
                            <div className="font-semibold">{a?.profiles?.full_name ?? "Unknown"}</div>
                            <div className="text-xs text-gray-500">{a?.profiles?.phone}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-medium">{a?.internships?.title}</div>
                        <div className="mt-0.5 text-xs text-gray-500">Note: {a?.id ? paymentRef(a.id) : "-"}</div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-semibold">{p.utr}</span>
                          <CopyButton text={p.utr} />
                        </div>
                        <div className="mt-1 text-xs text-gray-500">Sent {fmt(p.submitted_at)}</div>
                      </td>
                      <td className="px-5 py-4 font-semibold">₹{p.amount}</td>
                      <td className="px-5 py-4">
                        <Pill tone={p.status === "rejected" ? "rejected" : p.status === "verified" ? "verified" : "submitted"}>
                          {label[p.status]}
                        </Pill>
                        {p.status === "rejected" && p.reject_reason && (
                          <div className="mt-1.5 max-w-[200px] text-xs text-gray-500">{p.reject_reason}</div>
                        )}
                        {p.reviewed_at && <div className="mt-1.5 text-xs text-gray-400">{fmt(p.reviewed_at)}</div>}
                      </td>
                      <td className="px-5 py-4">
                        {p.status === "submitted" ? (
                          <div className="flex flex-wrap items-start gap-2">
                            <form action={verifyPayment}>
                              <input type="hidden" name="payment_id" value={p.id} />
                              <button className="rounded-lg bg-[#7ed03b] px-3 py-1.5 text-xs font-semibold transition hover:brightness-95">
                                Verify
                              </button>
                            </form>
                            <details>
                              <summary className="cursor-pointer list-none rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50 [&::-webkit-details-marker]:hidden">
                                Reject
                              </summary>
                              <form action={rejectPayment} className="mt-2 flex gap-2">
                                <input type="hidden" name="payment_id" value={p.id} />
                                <input
                                  name="reason"
                                  required
                                  minLength={3}
                                  maxLength={200}
                                  placeholder="Reason (student will see this)"
                                  className="w-52 rounded-lg border border-gray-300 px-3 py-1.5 text-xs outline-none focus:border-red-400"
                                />
                                <button className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white">Send</button>
                              </form>
                            </details>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}