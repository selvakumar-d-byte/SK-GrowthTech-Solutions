import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaffPage } from "@/lib/staff";
import { unlockTask, lockTask } from "@/app/manage/actions";
import ReviewForm from "@/components/ReviewForm";
import { Avatar, Pill, StatCard, paymentLabel } from "@/components/ui";
import { fmtLong, getState, hostOf, stateLabel, stateStyle } from "@/lib/task-ui";
import { changeApplicationBatch } from "@/app/admin/batch-actions";

export default async function ManagePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, profile } = await requireStaffPage(["admin", "mentor"], `/manage/${id}`);
  const backHref = profile.role === "admin" ? "/admin" : "/mentor";

  const { data: app } = await supabase
    .from("applications")
    .select("id, status, payment_status, internship_id, student_id, batch_id, batches(name), internships(title, duration_days)")
    .eq("id", id)
    .maybeSingle();
  if (!app) notFound();
  const a: any = app;

  const { data: stu } = await supabase
    .from("staff_students")
    .select("*")
    .eq("id", a.student_id)
    .maybeSingle();
  a.profiles = stu;

  const { data: batchList } =
    profile.role === "admin"
      ? await supabase.from("batches").select("id, name, is_active").order("created_at", { ascending: false })
      : { data: [] as any[] };

  const [{ data: tasks }, { data: unlocks }, { data: subs }] = await Promise.all([
    supabase.from("tasks").select("id, day_number, title").eq("internship_id", a.internship_id).order("day_number"),
    supabase.from("task_unlocks").select("task_id, deadline").eq("application_id", id),
    supabase
      .from("submissions")
      .select("id, task_id, content_url, notes, status, feedback, score, submitted_at")
      .eq("application_id", id)
      .order("submitted_at", { ascending: false }),
  ]);

  const total = tasks?.length ?? 0;
  const reviewed = (subs ?? []).filter((s) => s.status === "approved");
  const reviewedTasks = new Set(reviewed.map((s) => s.task_id));
  const awaiting = (subs ?? []).filter((s) => s.status === "submitted").length;
  const avg = reviewed.length
    ? (reviewed.reduce((sum, s) => sum + (s.score ?? 0), 0) / reviewed.length).toFixed(1) + "%"
    : "-";

  return (
    <div className="space-y-6">
      <Link href={backHref} className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-gray-900">
        ← Back
      </Link>

      {/* Student header */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar name={a.profiles?.full_name} size="lg" />
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">{a.profiles?.full_name}</h1>
              {a.profiles?.details_visible ? (
                <>
                  <p className="text-sm text-gray-600">
                    {a.profiles?.college} · {a.profiles?.course}, {a.profiles?.year}
                  </p>
                  <p className="text-sm text-gray-500">{a.profiles?.phone}</p>
                </>
              ) : (
                <p className="text-sm text-gray-400">Contact details are not shared with you</p>
              )}
            </div>
          </div>
          <div className="text-right">
            <div className="font-semibold">{a.internships?.title}</div>
            <div className="mt-2 flex flex-wrap justify-end gap-2">
              <Pill tone={a.status}>{a.status}</Pill>
              <Pill tone={a.payment_status}>{paymentLabel[a.payment_status]}</Pill>
              <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700">
                {a.batches?.name ?? "No batch"}
              </span>
            </div>
            {profile.role === "admin" && (
              <form action={changeApplicationBatch} className="mt-3 flex items-center justify-end gap-2">
                <input type="hidden" name="application_id" value={id} />
                <select
                  name="batch_id"
                  defaultValue={a.batch_id ?? ""}
                  className="rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-xs"
                >
                  <option value="">No batch</option>
                  {(batchList ?? []).map((b: any) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                      {b.is_active ? "" : " (archived)"}
                    </option>
                  ))}
                </select>
                <button className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold hover:bg-gray-50">
                  Change batch
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-6">
          <div className="flex justify-between text-sm font-semibold">
            <span>Progress</span>
            <span>
              {reviewedTasks.size} of {total} tasks reviewed
            </span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-[#7ed03b] transition-all"
              style={{ width: `${total ? (reviewedTasks.size / total) * 100 : 0}%` }}
            />
          </div>
        </div>

        {a.status !== "approved" && (
          <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
            This application is not approved yet, so tasks cannot be unlocked.
          </p>
        )}

        {a.status === "approved" && a.payment_status !== "verified" && (
          <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Payment is not verified yet, so tasks cannot be unlocked for this student.
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Tasks reviewed" value={`${reviewedTasks.size} / ${total}`} />
        <StatCard label="Average score" value={avg} />
        <StatCard label="Awaiting review" value={awaiting} hint={awaiting ? "Action needed" : "All caught up"} />
      </div>

      {/* Tasks */}
      <h2 className="text-xl font-bold">Tasks</h2>
      <div className="space-y-4">
        {tasks?.map((t) => {
          const unlock = unlocks?.find((u) => u.task_id === t.id);
          const taskSubs = (subs ?? []).filter((s) => s.task_id === t.id);
          const state = getState(unlock, taskSubs[0]);

          return (
            <div key={t.id} className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-4 p-5">
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 font-bold">
                    {t.day_number}
                  </div>
                  <div>
                    <div className="font-bold">{t.title}</div>
                    <div className="text-xs text-gray-500">
                      {unlock
                        ? unlock.deadline
                          ? `Deadline ${fmtLong(unlock.deadline)}`
                          : "No deadline"
                        : "Locked for this student"}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`rounded-md border px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ${stateStyle[state]}`}
                  >
                    {stateLabel[state]}
                  </span>

                   {a.status === "approved" && a.payment_status === "verified" && (
                    <>
                      <form action={unlockTask} className="flex items-center gap-2">
                        <input type="hidden" name="application_id" value={id} />
                        <input type="hidden" name="task_id" value={t.id} />
                        <input
                          name="days"
                          type="number"
                          min={1}
                          max={30}
                          defaultValue={1}
                          aria-label="Days to complete"
                          className="w-14 rounded-lg border border-gray-300 px-2 py-1.5 text-sm"
                        />
                        <span className="text-xs text-gray-500">day(s)</span>
                        <button className="rounded-lg bg-[#7ed03b] px-3.5 py-1.5 text-xs font-semibold">
                          {unlock ? "Reset deadline" : "Unlock"}
                        </button>
                      </form>
                      {unlock && taskSubs.length === 0 && (
                        <form action={lockTask}>
                          <input type="hidden" name="application_id" value={id} />
                          <input type="hidden" name="task_id" value={t.id} />
                          <button className="rounded-lg border border-gray-300 px-3.5 py-1.5 text-xs font-semibold hover:bg-gray-50">
                            Lock
                          </button>
                        </form>
                      )}
                    </>
                  )}
                </div>
              </div>

              {taskSubs.length > 0 && (
                <div className="space-y-3 border-t border-gray-200 bg-gray-50 p-5">
                  {taskSubs.map((s) => (
                    <div key={s.id} className="rounded-xl border border-gray-200 bg-white p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs text-gray-500">Submitted {fmtLong(s.submitted_at)}</span>
                        {s.status === "submitted" && <Pill tone="submitted">Awaiting review</Pill>}
                        {s.status === "approved" && <Pill tone="approved">Reviewed · {s.score ?? "-"}%</Pill>}
                        {s.status === "rejected" && <Pill tone="rejected">Changes requested</Pill>}
                      </div>

                      <div className="mt-3 flex items-center gap-3 rounded-xl border border-gray-200 p-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-xs font-bold text-amber-600">
                          URL
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-semibold">{hostOf(s.content_url)}</div>
                          <div className="truncate text-xs text-gray-500">{s.content_url}</div>
                        </div>
                        <a
                          href={s.content_url ?? "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="shrink-0 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold hover:bg-gray-50"
                        >
                          Open ↗
                        </a>
                      </div>

                      {s.notes && <p className="mt-3 whitespace-pre-line break-words text-sm text-gray-700">{s.notes}</p>}

                      {s.feedback && s.status !== "submitted" && (
                        <p className="mt-3 rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-700">
                          <b>Feedback:</b> {s.feedback}
                        </p>
                      )}

                      {s.status === "submitted" && <ReviewForm submissionId={s.id} applicationId={id} />}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}