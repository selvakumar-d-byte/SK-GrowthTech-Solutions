import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaffPage } from "@/lib/staff";
import { unlockTask, lockTask } from "@/app/manage/actions";
import { changeApplicationBatch } from "@/app/admin/batch-actions";
import ReviewForm from "@/components/ReviewForm";
import SubmitButton from "@/components/SubmitButton";
import { Alert, Avatar, Pill, ProgressBar, StatCard, paymentLabel } from "@/components/ui";
import { btn, ui } from "@/lib/admin-ui";
import { fmtLong, getState, hostOf, stateLabel, stateStyle } from "@/lib/task-ui";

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

  const { data: stu } = await supabase.from("staff_students").select("*").eq("id", a.student_id).maybeSingle();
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

  const approved = a.status === "approved";
  const paid = a.payment_status === "verified";
  const canUnlock = approved && paid;

  return (
    <div className="space-y-6">
      <Link
        href={backHref}
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#737373] transition hover:text-[#171717]"
      >
        ← Back
      </Link>

      {/* Student overview */}
      <section className={`${ui.card} p-5 sm:p-6`}>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <Avatar name={a.profiles?.full_name} size="lg" />
            <div className="min-w-0">
              <h1 className="break-words text-2xl font-extrabold tracking-tight text-[#171717]">
                {a.profiles?.full_name ?? "Student"}
              </h1>
              {a.profiles?.details_visible ? (
                <>
                  <p className="mt-0.5 text-sm text-[#525252]">
                    {a.profiles?.college} · {a.profiles?.course}, {a.profiles?.year}
                  </p>
                  <p className="text-sm text-[#737373]">{a.profiles?.phone}</p>
                </>
              ) : (
                <p className="mt-0.5 text-sm text-[#A3A3A3]">Contact details are not shared with you</p>
              )}
            </div>
          </div>

          <div className="lg:text-right">
            <div className="font-semibold text-[#171717]">{a.internships?.title}</div>
            <div className="mt-2 flex flex-wrap gap-2 lg:justify-end">
              <Pill tone={a.status}>{a.status}</Pill>
              <Pill tone={a.payment_status}>{paymentLabel[a.payment_status]}</Pill>
              <Pill tone="neutral">{a.batches?.name ?? "No batch"}</Pill>
            </div>

            {profile.role === "admin" && (
              <form action={changeApplicationBatch} className="mt-3 flex flex-wrap items-center gap-2 lg:justify-end">
                <input type="hidden" name="application_id" value={id} />
                <select
                  name="batch_id"
                  defaultValue={a.batch_id ?? ""}
                  aria-label="Batch"
                  className={`${ui.selectSm} w-[170px]`}
                >
                  <option value="">No batch</option>
                  {(batchList ?? []).map((b: any) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                      {b.is_active ? "" : " (archived)"}
                    </option>
                  ))}
                </select>
                <SubmitButton pendingText="Saving..." className={btn("secondary")}>
                  Change batch
                </SubmitButton>
              </form>
            )}
          </div>
        </div>

        <div className="mt-6 border-t border-[#EEF0EC] pt-5">
          <div className="flex items-center justify-between text-sm font-semibold">
            <span>Progress</span>
            <span className="text-[#737373]">
              {reviewedTasks.size} of {total} tasks reviewed
            </span>
          </div>
          <ProgressBar value={reviewedTasks.size} max={total} className="mt-2.5" />
        </div>
      </section>

      {!approved && (
        <Alert tone="warning">This application is not approved yet, so tasks cannot be unlocked.</Alert>
      )}
      {approved && !paid && (
        <Alert tone="warning">Payment is not verified yet, so tasks cannot be unlocked for this student.</Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Tasks reviewed" value={`${reviewedTasks.size} / ${total}`} />
        <StatCard label="Average score" value={avg} />
        <StatCard
          label="Awaiting review"
          value={awaiting}
          hint={awaiting ? "Action needed" : "All caught up"}
          tone={awaiting ? "default" : "green"}
        />
      </div>

      {/* Tasks */}
      <div>
        <h2 className="text-lg font-bold text-[#171717]">Tasks</h2>
        <p className="mt-0.5 text-sm text-[#737373]">Unlock tasks, review submissions and give feedback.</p>
      </div>

      <div className="space-y-4">
        {tasks?.map((t) => {
          const unlock = unlocks?.find((u) => u.task_id === t.id);
          const taskSubs = (subs ?? []).filter((s) => s.task_id === t.id);
          const state = getState(unlock, taskSubs[0]);

          return (
            <div key={t.id} className={`${ui.card} overflow-hidden`}>
              <div className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F3F4F1] font-bold text-[#171717]">
                    {t.day_number}
                  </div>
                  <div className="min-w-0">
                    <div className="truncate font-bold text-[#171717]">{t.title}</div>
                    <div className="mt-0.5 text-xs text-[#737373]">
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
                    className={`inline-flex h-6 items-center rounded-full border px-2.5 text-[11px] font-semibold uppercase tracking-wide ${stateStyle[state]}`}
                  >
                    {stateLabel[state]}
                  </span>

                  {canUnlock && (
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
                          className={`${ui.selectSm} w-16 px-2 text-center`}
                        />
                        <span className="text-xs text-[#737373]">day(s)</span>
                        <SubmitButton pendingText="Saving..." className={btn("success")}>
                          {unlock ? "Reset deadline" : "Unlock"}
                        </SubmitButton>
                      </form>
                      {unlock && taskSubs.length === 0 && (
                        <form action={lockTask}>
                          <input type="hidden" name="application_id" value={id} />
                          <input type="hidden" name="task_id" value={t.id} />
                          <SubmitButton pendingText="Locking..." className={btn("secondary")}>
                            Lock
                          </SubmitButton>
                        </form>
                      )}
                    </>
                  )}
                </div>
              </div>

              {taskSubs.length > 0 && (
                <div className="space-y-3 border-t border-[#E5E7E4] bg-[#FAFAF8] p-4 sm:p-5">
                  {taskSubs.map((s) => (
                    <div key={s.id} className="rounded-xl border border-[#E5E7E4] bg-white p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs text-[#737373]">Submitted {fmtLong(s.submitted_at)}</span>
                        {s.status === "submitted" && <Pill tone="submitted">Awaiting review</Pill>}
                        {s.status === "approved" && <Pill tone="approved">Reviewed · {s.score ?? "-"}%</Pill>}
                        {s.status === "rejected" && <Pill tone="rejected">Changes requested</Pill>}
                      </div>

                      <div className="mt-3 flex items-center gap-3 rounded-xl border border-[#E5E7E4] p-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-[11px] font-bold text-amber-600">
                          URL
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-semibold">{hostOf(s.content_url)}</div>
                          <div className="truncate text-xs text-[#737373]">{s.content_url}</div>
                        </div>
                        <a
                          href={s.content_url ?? "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={btn("secondary")}
                        >
                          Open ↗
                        </a>
                      </div>

                      {s.notes && (
                        <p className="mt-3 whitespace-pre-line break-words text-sm text-[#525252]">{s.notes}</p>
                      )}

                      {s.feedback && s.status !== "submitted" && (
                        <p className="mt-3 rounded-lg bg-[#F7F8F6] px-3 py-2.5 text-sm text-[#525252]">
                          <b className="text-[#171717]">Feedback:</b> {s.feedback}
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