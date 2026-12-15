import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { setApplicationStatus, setPaymentStatus } from "@/app/admin/actions";
import ApproveForm from "@/components/ApproveForm";
import BulkBar from "@/components/BulkBar";
import SelectAll from "@/components/SelectAll";
import { Avatar, PageHeader, Pill, StatCard, paymentLabel } from "@/components/ui";

const fmtDate = (d: string) =>
  new Date(d).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

const variants = {
  primary: "bg-[#7ed03b] text-[#111] hover:brightness-95",
  ghost: "border border-gray-300 text-gray-700 hover:bg-gray-50",
  danger: "border border-red-200 text-red-700 hover:bg-red-50",
};

function Act({
  id,
  field,
  value,
  label,
  variant,
}: {
  id: string;
  field: "status" | "payment_status";
  value: string;
  label: string;
  variant: keyof typeof variants;
}) {
  const action = field === "status" ? setApplicationStatus : setPaymentStatus;
  return (
    <form action={action}>
      <input type="hidden" name="application_id" value={id} />
      <input type="hidden" name={field} value={value} />
      <button className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${variants[variant]}`}>
        {label}
      </button>
    </form>
  );
}

const tabs = [
  ["all", "All"],
  ["pending", "Pending"],
  ["approved", "Approved"],
  ["rejected", "Rejected"],
] as const;

const qs = (p: Record<string, string>) => {
  const sp = new URLSearchParams();
  Object.entries(p).forEach(([k, v]) => {
    if (v && v !== "all") sp.set(k, v);
  });
  const s = sp.toString();
  return s ? `?${s}` : "";
};

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; batch?: string; ok?: string; error?: string; t?: string }>;
}) {
  const { status = "all", q = "", batch = "all", ok, error, t } = await searchParams;
  const supabase = await createClient();

  const [{ data }, { data: batchRows }] = await Promise.all([
    supabase
      .from("applications")
      .select(
        "id, status, payment_status, applied_at, batch_id, batches(name), profiles(full_name, college, course, year, phone), internships(title, fee)"
      )
      .order("applied_at", { ascending: false }),
    supabase.from("batches").select("id, name, is_active").order("created_at", { ascending: false }),
  ]);

  const apps: any[] = data ?? [];
  const allBatches = batchRows ?? [];
  const activeBatches = allBatches.filter((b) => b.is_active);
  const defaultBatchId = activeBatches[0]?.id ?? null;

  const scoped = apps.filter((a) =>
    batch === "all" ? true : batch === "none" ? !a.batch_id : a.batch_id === batch
  );
  const count = (s: string) => (s === "all" ? scoped.length : scoped.filter((a) => a.status === s).length);
  const paid = scoped.filter((a) => a.payment_status === "verified").length;

  const needle = q.trim().toLowerCase();
  const list = scoped.filter((a) => {
    if (status !== "all" && a.status !== status) return false;
    if (!needle) return true;
    const hay = `${a.profiles?.full_name ?? ""} ${a.profiles?.college ?? ""} ${a.internships?.title ?? ""}`.toLowerCase();
    return hay.includes(needle);
  });

  const tabHref = (key: string) => `/admin${qs({ status: key, q, batch })}`;
  const backUrl = `/admin${qs({ status, q, batch })}`;

  return (
    <div className="space-y-6">
      <PageHeader title="Applications" subtitle="Review student applications, assign batches and verify payments.">
        <div className="flex flex-wrap gap-2">
          <a
            href="/admin/export/students"
            className="rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-xs font-semibold transition hover:bg-gray-50"
          >
            Export students
          </a>
          <a
            href={`/admin/export/applications${qs({ batch, status })}`}
            className="rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-xs font-semibold transition hover:bg-gray-50"
          >
            Export applications
          </a>
          <a
            href={`/admin/export/scores${qs({ batch })}`}
            className="rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-xs font-semibold transition hover:bg-gray-50"
          >
            Export scores
          </a>
        </div>
      </PageHeader>

      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {ok && <p className="rounded-xl bg-[#e6f6d3] px-4 py-3 text-sm text-[#2f6b0f]">{ok}</p>}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total applications" value={scoped.length} />
        <StatCard label="Pending review" value={count("pending")} hint="Needs your decision" />
        <StatCard label="Approved" value={count("approved")} />
        <StatCard label="Payments verified" value={paid} />
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 p-4">
          <div className="flex flex-wrap gap-2">
            {tabs.map(([key, label]) => (
              <Link
                key={key}
                href={tabHref(key)}
                className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                  status === key ? "bg-[#111] text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {label} <span className="opacity-60">{count(key)}</span>
              </Link>
            ))}
          </div>

          <form action="/admin" className="flex flex-wrap gap-2">
            <input type="hidden" name="status" value={status} />
            <select
              name="batch"
              defaultValue={batch}
              aria-label="Filter by batch"
              className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm"
            >
              <option value="all">All batches</option>
              <option value="none">No batch</option>
              {allBatches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                  {b.is_active ? "" : " (archived)"}
                </option>
              ))}
            </select>
            <input
              name="q"
              defaultValue={q}
              placeholder="Search name, college or internship"
              className="w-56 max-w-full rounded-xl border border-gray-300 px-4 py-2 text-sm outline-none focus:border-[#6db52e]"
            />
            <button className="rounded-xl bg-[#111] px-4 py-2 text-sm font-semibold text-white">Apply</button>
          </form>
        </div>

        {list.length > 0 && (
          <BulkBar key={t ?? "bar"} batches={activeBatches} defaultBatchId={defaultBatchId} back={backUrl} />
        )}

        {list.length === 0 ? (
          <div className="px-6 py-16 text-center text-gray-500">No applications match this view.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="w-10 px-5 py-3">
                    <SelectAll />
                  </th>
                  <th className="px-3 py-3 font-semibold">Student</th>
                  <th className="px-5 py-3 font-semibold">Internship</th>
                  <th className="px-5 py-3 font-semibold">Application</th>
                  <th className="px-5 py-3 font-semibold">Payment</th>
                  <th className="px-5 py-3 text-right font-semibold">Tasks</th>
                </tr>
              </thead>
              <tbody key={t ?? "rows"}>
                {list.map((a) => (
                  <tr key={a.id} className="border-t border-gray-100 align-top">
                    <td className="px-5 py-4">
                      <input
                        type="checkbox"
                        name="ids"
                        value={a.id}
                        form="bulk-form"
                        aria-label={`Select ${a.profiles?.full_name ?? "application"}`}
                        className="h-4 w-4 cursor-pointer rounded border-gray-300"
                      />
                    </td>
                    <td className="px-3 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar name={a.profiles?.full_name} />
                        <div className="min-w-0">
                          <div className="font-semibold">{a.profiles?.full_name ?? "Unknown"}</div>
                          <div className="text-xs text-gray-500">
                            {a.profiles?.college} · {a.profiles?.course}, {a.profiles?.year}
                          </div>
                          <div className="text-xs text-gray-400">{a.profiles?.phone}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-medium">{a.internships?.title}</div>
                      <div className="mt-0.5 text-xs text-gray-500">
                        ₹{a.internships?.fee} · Applied {fmtDate(a.applied_at)}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <Pill tone={a.status}>{a.status}</Pill>
                        {a.status === "approved" && (
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                              a.batches?.name ? "bg-gray-100 text-gray-700" : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {a.batches?.name ?? "No batch"}
                          </span>
                        )}
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        {a.status !== "approved" && (
                          <ApproveForm applicationId={a.id} batches={activeBatches} defaultBatchId={defaultBatchId} />
                        )}
                        {a.status !== "rejected" && (
                          <Act
                            id={a.id}
                            field="status"
                            value="rejected"
                            label="Reject"
                            variant={a.status === "pending" ? "ghost" : "danger"}
                          />
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <Pill tone={a.payment_status}>{paymentLabel[a.payment_status]}</Pill>
                      <div className="mt-2">
                        {a.payment_status === "verified" ? (
                          <Act id={a.id} field="payment_status" value="unpaid" label="Mark unpaid" variant="ghost" />
                        ) : (
                          <Act id={a.id} field="payment_status" value="verified" label="Mark paid" variant="ghost" />
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      {a.status === "approved" ? (
                        <Link
                          href={`/manage/${a.id}`}
                          className="inline-block rounded-lg bg-[#111] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-black/80"
                        >
                          Manage →
                        </Link>
                      ) : (
                        <span className="text-xs text-gray-400">Approve first</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}