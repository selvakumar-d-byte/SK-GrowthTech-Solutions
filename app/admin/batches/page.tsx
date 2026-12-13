import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui";
import { createBatch, setBatchActive, deleteBatch } from "@/app/admin/batch-actions";

const input =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#6db52e]";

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

  const [{ data: batches }, { data: appsData }] = await Promise.all([
    supabase.from("batches").select("id, name, start_date, end_date, is_active").order("start_date", { ascending: false }),
    supabase.from("applications").select("batch_id, status, internships(title)"),
  ]);
  const apps: any[] = appsData ?? [];

  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const phase = (b: any) =>
    today < b.start_date ? "Upcoming" : b.end_date && today > b.end_date ? "Completed" : "Running";

  const noBatch = apps.filter((a) => !a.batch_id && a.status === "approved").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Batches"
        subtitle="Group students into batches. Choose a batch when you approve an application."
      />

      {noBatch > 0 && (
        <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {noBatch} approved student{noBatch === 1 ? "" : "s"} {noBatch === 1 ? "has" : "have"} no batch yet. Open the
          student from Applications, then use Manage to assign a batch.
        </p>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[340px_1fr]">
        <section className="rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-bold">New batch</h2>

          {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          {ok && <p className="mt-4 rounded-xl bg-[#e6f6d3] px-4 py-3 text-sm text-[#2f6b0f]">{ok}</p>}

          <form action={createBatch} className="mt-4 space-y-3">
            <input name="name" required maxLength={60} placeholder="Batch name (e.g., Batch 1: Jan 2027)" className={input} />
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-gray-500">
                Start date
              </label>
              <input name="start_date" type="date" required className={input} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-gray-500">
                End date (optional)
              </label>
              <input name="end_date" type="date" className={input} />
            </div>
            <button className="w-full rounded-xl bg-[#7ed03b] py-3 text-sm font-bold transition hover:brightness-95">
              Create batch
            </button>
          </form>
        </section>

        <section>
          <div className="mb-3 text-sm font-semibold text-gray-500">
            {batches?.length ?? 0} batch{(batches?.length ?? 0) === 1 ? "" : "es"}
          </div>

          {!batches?.length ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center text-gray-500">
              No batches yet. Create the first one.
            </div>
          ) : (
            <div className="space-y-4">
              {batches.map((b) => {
                const mine = apps.filter((a) => a.batch_id === b.id);
                const approved = mine.filter((a) => a.status === "approved");
                const byInternship = new Map<string, number>();
                approved.forEach((a) => {
                  const t = a.internships?.title ?? "Internship";
                  byInternship.set(t, (byInternship.get(t) ?? 0) + 1);
                });
                const p = phase(b);

                return (
                  <div key={b.id} className="rounded-2xl border border-gray-200 bg-white p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-bold">{b.name}</h3>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
                              p === "Running"
                                ? "bg-[#e6f6d3] text-[#2f6b0f] ring-[#c5e8a0]"
                                : p === "Upcoming"
                                  ? "bg-blue-50 text-blue-700 ring-blue-200"
                                  : "bg-gray-100 text-gray-600 ring-gray-200"
                            }`}
                          >
                            {p}
                          </span>
                          {!b.is_active && (
                            <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-600">
                              Archived
                            </span>
                          )}
                        </div>
                        <div className="mt-1 text-sm text-gray-500">
                          {fmt(b.start_date)}
                          {b.end_date ? ` to ${fmt(b.end_date)}` : " onwards"}
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-2xl font-extrabold">{approved.length}</div>
                        <div className="text-xs text-gray-500">approved students</div>
                      </div>
                    </div>

                    {byInternship.size > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {[...byInternship.entries()].map(([t, n]) => (
                          <span key={t} className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                            {t.replace(" Internship", "")}: {n}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-4">
                      <a
                        href={`/admin/export/applications?batch=${b.id}`}
                        className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold transition hover:bg-gray-50"
                      >
                        Export applications
                      </a>
                      <a
                        href={`/admin/export/scores?batch=${b.id}`}
                        className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold transition hover:bg-gray-50"
                      >
                        Export scores
                      </a>
                      <form action={setBatchActive}>
                        <input type="hidden" name="batch_id" value={b.id} />
                        <input type="hidden" name="active" value={String(!b.is_active)} />
                        <button className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold transition hover:bg-gray-50">
                          {b.is_active ? "Archive" : "Make active"}
                        </button>
                      </form>
                      {mine.length === 0 && (
                        <form action={deleteBatch}>
                          <input type="hidden" name="batch_id" value={b.id} />
                          <button className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50">
                            Delete
                          </button>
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