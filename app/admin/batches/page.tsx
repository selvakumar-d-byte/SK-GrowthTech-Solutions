import { createClient } from "@/lib/supabase/server";
import { fetchAllRows } from "@/lib/fetch-all";
import { createBatch, setBatchActive, deleteBatch } from "@/app/admin/batch-actions";
import SubmitButton from "@/components/SubmitButton";
import { Alert, EmptyState, PageHeader, Pill, StatCard } from "@/components/ui";
import { btn, ui } from "@/lib/admin-ui";

const fmt = (d: string) =>
  new Date(`${d}T00:00:00+05:30`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

export default async function BatchesPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { ok, error } = await searchParams;
  const supabase = await createClient();

  const [{ data: batches }, apps] = await Promise.all([
    supabase.from("batches").select("id, name, start_date, end_date, is_active").order("start_date", { ascending: false }),
    fetchAllRows<any>((from, to) =>
      supabase.from("applications").select("id, batch_id, status, internships(title)").order("id").range(from, to)
    ),
  ]);
  const list = batches ?? [];

  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const phase = (b: any) =>
    today < b.start_date ? "Upcoming" : b.end_date && today > b.end_date ? "Completed" : "Running";

  const noBatch = apps.filter((a) => !a.batch_id && a.status === "approved").length;
  const inBatches = apps.filter((a) => a.batch_id && a.status === "approved").length;
  const running = list.filter((b) => phase(b) === "Running").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Batches"
        subtitle="Group students into batches. Choose a batch when you approve an application."
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Batches" value={list.length} />
        <StatCard label="Active" value={list.filter((b) => b.is_active).length} />
        <StatCard label="Running now" value={running} />
        <StatCard label="Students in batches" value={inBatches} />
      </div>

      {noBatch > 0 && (
        <Alert tone="warning">
          {noBatch} approved student{noBatch === 1 ? "" : "s"} {noBatch === 1 ? "has" : "have"} no batch yet. Open the
          student from Applications, then use Manage to assign a batch.
        </Alert>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">
        <section className={`${ui.card} p-5 sm:p-6`}>
          <h2 className="text-lg font-bold">New batch</h2>

          {error && (
            <div className="mt-4">
              <Alert tone="error">{error}</Alert>
            </div>
          )}
          {ok && (
            <div className="mt-4">
              <Alert tone="success">{ok}</Alert>
            </div>
          )}

          <form action={createBatch} className="mt-4 space-y-3">
            <div>
              <label className={ui.label}>Batch name</label>
              <input name="name" required maxLength={60} placeholder="e.g., Batch 1: Jan 2027" className={ui.input} />
            </div>
            <div>
              <label className={ui.label}>Start date</label>
              <input name="start_date" type="date" required className={ui.input} />
            </div>
            <div>
              <label className={ui.label}>End date (optional)</label>
              <input name="end_date" type="date" className={ui.input} />
            </div>
            <SubmitButton pendingText="Creating..." className={btn("primary", "h-10 w-full")}>
              Create batch
            </SubmitButton>
          </form>
        </section>

        <section>
          {list.length === 0 ? (
            <div className={ui.card}>
              <EmptyState title="No batches yet" description="Create the first batch to start grouping students." />
            </div>
          ) : (
            <div className="space-y-4">
              {list.map((b) => {
                const mine = apps.filter((a) => a.batch_id === b.id);
                const approved = mine.filter((a) => a.status === "approved");
                const byInternship = new Map<string, number>();
                approved.forEach((a) => {
                  const t = a.internships?.title ?? "Internship";
                  byInternship.set(t, (byInternship.get(t) ?? 0) + 1);
                });
                const p = phase(b);

                return (
                  <div key={b.id} className={`${ui.card} p-5`}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-bold text-[#171717]">{b.name}</h3>
                          <Pill tone={p === "Running" ? "approved" : p === "Upcoming" ? "submitted" : "neutral"}>{p}</Pill>
                          {!b.is_active && <Pill tone="neutral">Archived</Pill>}
                        </div>
                        <div className="mt-1 text-sm text-[#737373]">
                          {fmt(b.start_date)}
                          {b.end_date ? ` to ${fmt(b.end_date)}` : " onwards"}
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-2xl font-extrabold leading-none text-[#171717]">{approved.length}</div>
                        <div className="mt-1 text-xs text-[#737373]">approved students</div>
                      </div>
                    </div>

                    {byInternship.size > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {[...byInternship.entries()].map(([t, n]) => (
                          <Pill key={t} tone="neutral">
                            {t.replace(" Internship", "")}: {n}
                          </Pill>
                        ))}
                      </div>
                    )}

                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#EEF0EC] pt-4">
                      <a href={`/admin/export/applications?batch=${b.id}`} className={btn("secondary")}>
                        Export applications
                      </a>
                      <a href={`/admin/export/scores?batch=${b.id}`} className={btn("secondary")}>
                        Export scores
                      </a>
                      <form action={setBatchActive}>
                        <input type="hidden" name="batch_id" value={b.id} />
                        <input type="hidden" name="active" value={String(!b.is_active)} />
                        <SubmitButton pendingText="Saving..." className={btn("secondary")}>
                          {b.is_active ? "Archive" : "Make active"}
                        </SubmitButton>
                      </form>
                      {mine.length === 0 && (
                        <form action={deleteBatch}>
                          <input type="hidden" name="batch_id" value={b.id} />
                          <SubmitButton pendingText="Deleting..." className={btn("danger")}>
                            Delete
                          </SubmitButton>
                        </form>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
} 