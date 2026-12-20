import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import CopyButton from "@/components/CopyButton";
import SubmitButton from "@/components/SubmitButton";
import { Alert, Avatar, EmptyState, PageHeader, Pill, StatCard } from "@/components/ui";
import { verifyPayment, rejectPayment } from "@/app/admin/payment-actions";
import { paymentRef } from "@/lib/upi";
import { btn, ui } from "@/lib/admin-ui";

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

const empty: Record<string, [string, string]> = {
  submitted: ["No payments to verify", "New payment submissions will appear here."],
  verified: ["No verified payments yet", "Payments you verify will be listed here."],
  rejected: ["No rejected payments", "Payments you reject will be listed here."],
  all: ["No payments yet", "Payment submissions from students will appear here."],
};

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; ok?: string; error?: string }>;
}) {
  const { status = "submitted", q = "", ok, error } = await searchParams;
  const supabase = await createClient();

  const [{ data }, { data: batchRows }] = await Promise.all([
    supabase
      .from("payments")
      .select(
        "id, utr, amount, status, reject_reason, submitted_at, reviewed_at, applications(id, status, batch_id, profiles(full_name, phone), internships(title))"
      )
      .order("submitted_at", { ascending: false })
      .limit(1000),
    supabase.from("batches").select("id, name").eq("is_active", true).order("created_at", { ascending: false }),
  ]);

  const all: any[] = data ?? [];
  const batches = batchRows ?? [];
  const defaultBatchId = batches[0]?.id ?? "";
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
  const backUrl = `/admin/payments?status=${status}${q ? `&q=${encodeURIComponent(q)}` : ""}`;
  const [emptyTitle, emptyText] = needle ? ["No payments found", "Try a different search term."] : (empty[status] ?? empty.all);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments"
        subtitle="Check each UTR in your bank app (amount and UTR must match). Verify to approve the student, or reject only the payment."
      />

      {error && <Alert tone="error">{error}</Alert>}
      {ok && <Alert tone="success">{ok}</Alert>}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="To verify"
          value={count("submitted")}
          hint={count("submitted") ? "Needs your check" : "All caught up"}
        />
        <StatCard label="Verified" value={count("verified")} />
        <StatCard label="Rejected" value={count("rejected")} />
        <StatCard label="Verified amount" value={`₹${total.toLocaleString("en-IN")}`} tone="green" />
      </div>

      <div className={`${ui.card} overflow-hidden`}>
        <div className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="inline-flex max-w-full flex-wrap gap-1 self-start rounded-xl bg-[#F3F4F1] p-1">
            {tabs.map(([key, text]) => (
              <Link
                key={key}
                href={tabHref(key)}
                aria-current={status === key ? "page" : undefined}
                className={`inline-flex h-8 items-center gap-2 rounded-lg px-3.5 text-[13px] font-semibold transition ${
                  status === key
                    ? "bg-white text-[#171717] shadow-sm ring-1 ring-[#E5E7E4]"
                    : "text-[#737373] hover:text-[#171717]"
                }`}
              >
                {text}
                <span className={status === key ? "text-[#737373]" : "text-[#A3A3A3]"}>{count(key)}</span>
              </Link>
            ))}
          </div>

          <form action="/admin/payments" className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 lg:w-[380px]">
            <input type="hidden" name="status" value={status} />
            <input name="q" defaultValue={q} placeholder="Search UTR, name or phone" className={ui.input} />
            <button className={btn("primary", "h-10 px-5")}>Search</button>
          </form>
        </div>

        {list.length === 0 ? (
          <div className="border-t border-[#E5E7E4]">
            <EmptyState title={emptyTitle} description={emptyText} />
          </div>
        ) : (
          <div className="overflow-x-auto border-t border-[#E5E7E4]">
            <table className="w-full min-w-[1020px] text-left text-sm">
              <thead className="bg-[#FAFAF8]">
                <tr>
                  <th className={ui.th}>Student</th>
                  <th className={ui.th}>Internship</th>
                  <th className={ui.th}>UTR</th>
                  <th className={ui.th}>Amount</th>
                  <th className={ui.th}>Status</th>
                  <th className={`${ui.th} text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {list.map((p) => {
                  const a = p.applications;
                  const pending = a?.status === "pending";
                  const needsBatch = pending || !a?.batch_id;
                  return (
                    <tr key={p.id} className="border-t border-[#EEF0EC] align-top transition hover:bg-[#FAFBF9]">
                      <td className={ui.td}>
                        <div className="flex items-center gap-3">
                          <Avatar name={a?.profiles?.full_name} />
                          <div className="min-w-0 max-w-[220px]">
                            <div className="truncate font-semibold text-[#171717]">
                              {a?.profiles?.full_name ?? "Unknown"}
                            </div>
                            <div className="text-xs text-[#737373]">{a?.profiles?.phone}</div>
                          </div>
                        </div>
                      </td>

                      <td className={ui.td}>
                        <div className="font-medium text-[#171717]">{a?.internships?.title}</div>
                        <div className="mt-1 flex flex-wrap items-center gap-2">
                          {a?.status && <Pill tone={a.status}>{a.status}</Pill>}
                          <span className="text-xs text-[#737373]">Note: {a?.id ? paymentRef(a.id) : "-"}</span>
                        </div>
                      </td>

                      <td className={ui.td}>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[13px] font-semibold tracking-tight">{p.utr}</span>
                          <CopyButton text={p.utr} />
                        </div>
                        <div className="mt-1 text-xs text-[#737373]">Sent {fmt(p.submitted_at)}</div>
                      </td>

                      <td className={`${ui.td} font-semibold text-[#171717]`}>₹{p.amount}</td>

                      <td className={ui.td}>
                        <Pill tone={p.status === "rejected" ? "rejected" : p.status === "verified" ? "verified" : "submitted"}>
                          {label[p.status]}
                        </Pill>
                        {p.status === "rejected" && p.reject_reason && (
                          <div className="mt-1.5 max-w-[220px] text-xs text-[#737373]">Reason: {p.reject_reason}</div>
                        )}
                        {p.reviewed_at && <div className="mt-1.5 text-xs text-[#A3A3A3]">{fmt(p.reviewed_at)}</div>}
                      </td>

                      <td className={ui.td}>
                        {p.status === "submitted" ? (
                          <div className="flex flex-wrap items-start justify-end gap-2">
                            <form action={verifyPayment} className="flex flex-col items-end gap-2">
                              <input type="hidden" name="payment_id" value={p.id} />
                              <input type="hidden" name="back" value={backUrl} />
                              {needsBatch && (
                                <select
                                  name="batch_id"
                                  defaultValue={defaultBatchId}
                                  aria-label="Batch"
                                  className={`${ui.selectSm} w-[160px]`}
                                >
                                  <option value="">No batch</option>
                                  {batches.map((b) => (
                                    <option key={b.id} value={b.id}>
                                      {b.name}
                                    </option>
                                  ))}
                                </select>
                              )}
                              <SubmitButton pendingText="Verifying..." className={btn("success")}>
                                {pending ? "Verify and approve" : "Verify"}
                              </SubmitButton>
                            </form>

                            <details>
                              <summary
                                className={`${btn("danger")} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}
                              >
                                Reject payment
                              </summary>
                              <form
                                action={rejectPayment}
                                className="mt-2 w-60 space-y-2 rounded-xl border border-red-200 bg-red-50/40 p-3 text-left"
                              >
                                <input type="hidden" name="payment_id" value={p.id} />
                                <input type="hidden" name="back" value={backUrl} />
                                <label className="block text-xs font-semibold text-[#525252]">
                                  Reason (the student will see this)
                                </label>
                                <input
                                  name="reason"
                                  required
                                  minLength={3}
                                  maxLength={200}
                                  placeholder="e.g. UTR not found in our bank"
                                  className={ui.selectSm}
                                />
                                <SubmitButton
                                  pendingText="Sending..."
                                  className="inline-flex h-9 w-full items-center justify-center rounded-[10px] bg-red-600 text-[13px] font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                                >
                                  Reject payment
                                </SubmitButton>
                              </form>
                            </details>
                          </div>
                        ) : (
                          <div className="text-right text-xs text-[#A3A3A3]">-</div>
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