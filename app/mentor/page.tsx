import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Avatar, StatCard } from "@/components/ui";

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
      <header className="rounded-3xl bg-[#111] px-6 py-8 text-white sm:px-10">
        <h1 className="text-2xl font-extrabold sm:text-3xl">My students</h1>
        <p className="mt-2 text-sm text-gray-300">
          {totalWaiting
            ? `${totalWaiting} submission${totalWaiting === 1 ? " is" : "s are"} waiting for your review.`
            : "You are all caught up."}
        </p>
      </header>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatCard label="Active students" value={apps.length} />
        <StatCard label="Awaiting review" value={totalWaiting} />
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
            <section key={title}>
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-lg font-bold">{title}</h2>
                <span className="text-sm text-gray-500">
                  {list.length} student{list.length === 1 ? "" : "s"}
                </span>
              </div>

              <div className="mt-3 grid gap-4 xl:grid-cols-2">
                {sorted.map((a) => {
                  const s: any = student.get(a.student_id);
                  const n = waiting.get(a.id) ?? 0;
                  const total = a.internships?.duration_days ?? 7;
                  const reviewed = done.get(a.id)?.size ?? 0;

                  return (
                    <Link
                      key={a.id}
                      href={`/manage/${a.id}`}
                      className={`block rounded-2xl border bg-white p-5 transition hover:border-[#6db52e] hover:shadow-md ${n ? "border-[#7ed03b]" : "border-[#e5e7e4]"}`}
                    >
                      <div className="flex items-start gap-3">
                        <Avatar name={s?.full_name} />
                        <div className="min-w-0 flex-1">
                          <div className="break-words font-bold">{s?.full_name ?? "Student"}</div>
                          {a.batches?.name && <div className="text-xs font-semibold text-gray-600">{a.batches.name}</div>}
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${n ? "bg-[#7ed03b] text-[#111]" : "bg-gray-100 text-gray-500"}`}
                        >
                          {n ? `${n} to review` : "Up to date"}
                        </span>
                      </div>

                      <div className="mt-3 break-words text-xs text-gray-500">
                        {s?.details_visible ? (
                          <>
                            <div>{s.college} · {s.course}, {s.year}</div>
                            <div>{s.phone}</div>
                          </>
                        ) : (
                          "Contact details are not shared with you"
                        )}
                      </div>

                      <div className="mt-4 flex justify-between text-xs font-semibold text-gray-600">
                        <span>Tasks reviewed</span>
                        <span>{reviewed}/{total}</span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-gray-100">
                        <div className="h-full rounded-full bg-[#7ed03b]" style={{ width: `${(reviewed / total) * 100}%` }} />
                      </div>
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