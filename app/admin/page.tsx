import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { setApplicationStatus, setPaymentStatus } from "@/app/admin/actions";
import ApproveForm from "@/components/ApproveForm";
import BulkBar from "@/components/BulkBar";
import SelectAll from "@/components/SelectAll";
import SubmitButton from "@/components/SubmitButton";
import { Alert, Avatar, EmptyState, PageHeader, Pill, StatCard, paymentLabel } from "@/components/ui";
import { btn, ui, type BtnVariant } from "@/lib/admin-ui";

const fmtDate = (d: string) =>
  new Date(d).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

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
  variant: BtnVariant;
}) {
  const action = field === "status" ? setApplicationStatus : setPaymentStatus;
  return (
    <form action={action}>
      <input type="hidden" name="application_id" value={id} />
      <input type="hidden" name={field} value={value} />
      <SubmitButton pendingText="Saving..." className={btn(variant)}>
        {label}
      </SubmitButton>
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
        <a href="/admin/export/students" className={btn("secondary")}>
          Export students
        </a>
        <a href={`/admin/export/applications${qs({ batch, status })}`} className={btn("secondary")}>
          Export applications
        </a>
        <a href={`/admin/export/scores${qs({ batch })}`} className={btn("secondary")}>
          Export scores
        </a>
      </PageHeader>

      {error && <Alert tone="error">{error}</Alert>}
      {ok && <Alert tone="success">{ok}</Alert>}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total applications" value={scoped.length} />
        <StatCard label="Pending review" value={count("pending")} hint="Needs your decision" />
        <StatCard label="Approved" value={count("approved")} />
        <StatCard label="Payments verified" value={paid} />
      </div>

      <div className={`${ui.card} overflow-hidden`}>
        {/* Filters */}
        <div className="flex flex-col gap-3 p-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="inline-flex max-w-full flex-wrap gap-1 self-start rounded-xl bg-[#F3F4F1] p-1">
            {tabs.map(([key, label]) => (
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
                {label}
                <span className={status === key ? "text-[#737373]" : "text-[#A3A3A3]"}>{count(key)}</span>
              </Link>
            ))}
          </div>

          <form action="/admin" className="grid grid-cols-1 gap-2 sm:grid-cols-[180px_minmax(200px,280px)_auto]">
            <input type="hidden" name="status" value={status} />
            <select name="batch" defaultValue={batch} aria-label="Filter by batch" className={ui.select}>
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
              className={ui.input}
            />
            <button className={btn("primary", "h-10 px-5")}>Apply</button>
          </form>
        </div>

        {list.length > 0 && (
          <BulkBar key={t ?? "bar"} batches={activeBatches} defaultBatchId={defaultBatchId} back={backUrl} />
        )}

        {list.length === 0 ? (
          <div className="border-t border-[#E5E7E4]">
            <EmptyState
              title={apps.length === 0 ? "No applications yet" : "No applications found"}
              description={
                apps.length === 0
                  ? "New student applications will appear here."
                  : "Try a different status, batch or search term."
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto border-t border-[#E5E7E4]">
            <table className="w-full min-w-[1080px] text-left text-sm">
              <thead className="bg-[#FAFAF8]">
                <tr>
                  <th className="w-12 px-4 py-3">
                    <SelectAll />
                  </th>
                  <th className={ui.th}>Student</th>
                  <th className={ui.th}>Internship</th>
                  <th className={ui.th}>Application</th>
                  <th className={ui.th}>Payment</th>
                  <th className={`${ui.th} text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody key={t ?? "rows"}>
                {list.map((a) => (
                  <tr key={a.id} className="border-t border-[#EEF0EC] transition hover:bg-[#FAFBF9]">
                    <td className="px-4 py-4 align-middle">
                      <input
                        type="checkbox"
                        name="ids"
                        value={a.id}
                        form="bulk-form"
                        aria-label={`Select ${a.profiles?.full_name ?? "application"}`}
                        className="h-4 w-4 cursor-pointer rounded border-gray-300 accent-[#111]"
                      />
                    </td>

                    <td className={ui.td}>
                      <div className="flex items-center gap-3">
                        <Avatar name={a.profiles?.full_name} />
                        <div className="min-w-0 max-w-[260px]">
                          <div className="truncate font-semibold text-[#171717]" title={a.profiles?.full_name ?? ""}>
                            {a.profiles?.full_name ?? "Unknown"}
                          </div>
                          <div
                            className="truncate text-xs text-[#737373]"
                            title={`${a.profiles?.college ?? ""} · ${a.profiles?.course ?? ""}, ${a.profiles?.year ?? ""}`}
                          >
                            {a.profiles?.college} · {a.profiles?.course}, {a.profiles?.year}
                          </div>
                          <div className="text-xs text-[#A3A3A3]">{a.profiles?.phone}</div>
                        </div>
                      </div>
                    </td>

                    <td className={ui.td}>
                      <div className="font-medium text-[#171717]">{a.internships?.title}</div>
                      <div className="mt-0.5 text-xs text-[#737373]">
                        ₹{a.internships?.fee} · Applied {fmtDate(a.applied_at)}
                      </div>
                    </td>

                    <td className={ui.td}>
                      <div className="flex flex-col items-start gap-1.5">
                        <Pill tone={a.status}>{a.status}</Pill>
                        {a.status === "approved" && (
                          <span className="text-xs text-[#737373]">{a.batches?.name ?? "No batch"}</span>
                        )}
                      </div>
                    </td>

                    <td className={ui.td}>
                      <Pill tone={a.payment_status}>{paymentLabel[a.payment_status]}</Pill>
                    </td>

                    <td className={ui.td}>
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        {a.status !== "approved" && (
                          <ApproveForm applicationId={a.id} batches={activeBatches} defaultBatchId={defaultBatchId} />
                        )}
                        {a.status !== "rejected" && (
                          <Act id={a.id} field="status" value="rejected" label="Reject" variant="danger" />
                        )}
                        {a.payment_status === "verified" ? (
                          <Act id={a.id} field="payment_status" value="unpaid" label="Mark unpaid" variant="secondary" />
                        ) : (
                          <Act id={a.id} field="payment_status" value="verified" label="Mark paid" variant="secondary" />
                        )}
                        {a.status === "approved" ? (
                          <Link href={`/manage/${a.id}`} className={btn("primary")}>
                            Manage →
                          </Link>
                        ) : (
                          <span className="inline-flex h-9 items-center px-2 text-xs text-[#A3A3A3]">Approve first</span>
                        )}
                      </div>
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
};