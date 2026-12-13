import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Avatar, PageHeader, StatCard } from "@/components/ui";

export default async function MentorPage() {
  const supabase = await createClient();

  const { data } = await supabase
    .from("applications")
    .select("id, student_id, batches(name), internships(title, duration_days)")
    .eq("status", "approved")
    .order("applied_at");
  const apps: any[] = data ?? [];

  const studentIds = [...new Set(apps.map((a) => a.student_id))];
  const { data: studentRows } = studentIds.length
    ? await supabase.from("staff_students").select("*").in("id", studentIds)
    : { data: [] as any[] };
  const student = new Map((studentRows ?? []).map((s: any) => [s.id, s]));

  const { data: subs } = await supabase
    .from("submissions")
    .select("application_id, task_id, status")
    .in("status", ["submitted", "approved"]);

  const waiting = new Map<string, number>();
  const done = new Map<string, Set<string>>();
  (subs ?? []).forEach((s) => {
    if (s.status === "submitted") waiting.set(s.application_id, (waiting.get(s.application_id) ?? 0) + 1);
    if (s.status === "approved") {
      const set = done.get(s.application_id) ?? new Set<string>();
      set.add(s.task_id);
      done.set(s.application_id, set);
    }
  });

  const totalWaiting = apps.reduce((n, a) => n + (waiting.get(a.id) ?? 0), 0);
  const completed = apps.filter((a) => (done.get(a.id)?.size ?? 0) >= (a.internships?.duration_days ?? 7)).length;

  const groups = new Map<string, any[]>();
  apps.forEach((a) => {
    const key = a.internships?.title ?? "Internship";
    groups.set(key, [...(groups.get(key) ?? []), a]);
  });

  return (
    <div className="space-y-6">
      <PageHeader title="My students" subtitle="Students in the internships assigned to you." />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatCard label="Active students" value={apps.length} />
        <StatCard
          label="Awaiting review"
          value={totalWaiting}
          hint={totalWaiting ? "Submissions need your review" : "All caught up"}
        />
        <StatCard label="Completed all tasks" value={completed} />
      </div>

      {groups.size === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center text-gray-500">
          No approved students yet, or no internship has been assigned to you.
        </div>
      ) : (
        [...groups.entries()].map(([title, list]) => {
          const sorted = [...list].sort((x, y) => (waiting.get(y.id) ?? 0) - (waiting.get(x.id) ?? 0));
          return (
            <section key={title} className="rounded-2xl border border-gray-200 bg-white">
              <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
                <h2 className="text-lg font-bold">{title}</h2>
                <span className="text-sm text-gray-500">
                  {list.length} student{list.length === 1 ? "" : "s"}
                </span>
              </div>

              <div className="divide-y divide-gray-100">
                {sorted.map((a) => {
                  const s: any = student.get(a.student_id);
                  const n = waiting.get(a.id) ?? 0;
                  const total = a.internships?.duration_days ?? 7;
                  const reviewed = done.get(a.id)?.size ?? 0;

                  return (
                    <Link
                      key={a.id}
                      href={`/manage/${a.id}`}
                      className="flex flex-wrap items-center gap-4 px-5 py-4 transition hover:bg-gray-50"
                    >
                      <Avatar name={s?.full_name} />
                      <div className="min-w-0 flex-1 basis-52">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold">{s?.full_name ?? "Student"}</span>
                          {a.batches?.name && (
                            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-600">
                              {a.batches.name}
                            </span>
                          )}
                        </div>
                        {s?.details_visible ? (
                          <>  
                            <div className="text-xs text-gray-500">
                              {s.college} · {s.course}, {s.year}
                            </div>
                            <div className="text-xs text-gray-400">{s.phone}</div>
                          </>
                        ) : (
                          <div className="text-xs text-gray-400">Contact details are not shared with you</div>
                        )}
                      </div>

                      <div className="w-40">
                        <div className="flex justify-between text-xs font-semibold text-gray-600">
                          <span>Progress</span>
                          <span>
                            {reviewed}/{total}
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-gray-100">
                          <div
                            className="h-full rounded-full bg-[#7ed03b]"
                            style={{ width: `${(reviewed / total) * 100}%` }}
                          />
                        </div>
                      </div>

                      {n > 0 ? (
                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-200">
                          {n} to review
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-gray-400">Up to date</span>
                      )}
                      <span className="text-gray-400">→</span>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })
      )}
    </div>
  );
}