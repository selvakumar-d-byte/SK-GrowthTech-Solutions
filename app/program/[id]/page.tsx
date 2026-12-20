import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import Drawer from "@/components/Drawer";
import CopyButton from "@/components/CopyButton";
import { createClient } from "@/lib/supabase/server";
import { submitTask } from "@/app/program/actions";
import { fmtLong, getState, hostOf, stateLabel, stateStyle } from "@/lib/task-ui";
import Announcements from "@/components/Announcements";

export const metadata = { title: "My program", robots: { index: false, follow: false } };

const label = "text-sm font-bold text-[#171717]";
const field = "w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#6db52e]";

function Ring({ value, max, dark }: { value: number; max: number; dark?: boolean }) {
  const r = 46;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-28 w-28 shrink-0">
      <svg viewBox="0 0 108 108" className="h-full w-full -rotate-90">
        <circle cx="54" cy="54" r={r} fill="none" strokeWidth="8" className={dark ? "stroke-white/10" : "stroke-gray-100"} />
        <circle
          cx="54"
          cy="54"
          r={r}
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          className="stroke-[#7ed03b]"
          strokeDasharray={c}
          strokeDashoffset={c - (c * value) / (max || 1)}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-2xl font-extrabold">
        {dark ? `${value}/${max}` : value}
      </div>
    </div>
  );
}

export default async function ProgramPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ task?: string; error?: string }>;
}) {
  const { id } = await params;
  const { task, error } = await searchParams;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=/program/${id}`);

  const { data: app } = await supabase
    .from("applications")
    .select("id, status, payment_status, internships(title, fee, duration_days)")
    .eq("id", id)
    .eq("student_id", user.id)
    .maybeSingle();
  if (!app) notFound();
  const a: any = app;

  if (a.status !== "approved") {
    return (
      <>
        <Navbar />
        <main className="mx-auto max-w-2xl px-6 py-12">
          <h1 className="text-2xl font-extrabold">{a.internships?.title}</h1>
          <p className="mt-3 text-gray-600">
            Your application is {a.status}. You can open the program once it is approved.
          </p>
          <Link href="/dashboard" className="mt-6 inline-block rounded-full bg-[#111] px-6 py-3 font-bold text-white">
            Back to dashboard
          </Link>
        </main>
      </>
    );
  }

  const { data: unlocks } = await supabase
    .from("task_unlocks")
    .select("task_id, deadline, tasks(day_number, title, description)")
    .eq("application_id", id);

  const { data: subs } = await supabase
    .from("submissions")
    .select("id, task_id, content_url, notes, status, feedback, score, submitted_at")
    .eq("application_id", id)
    .order("submitted_at", { ascending: false });

  const total: number = a.internships?.duration_days ?? 7;
  const base = `/program/${id}`;

  const rows = Array.from({ length: total }, (_, i) => i + 1).map((n) => {
    const u: any = unlocks?.find((x: any) => x.tasks?.day_number === n);
    const latest: any = u ? subs?.find((s) => s.task_id === u.task_id) : undefined;
    return { n, u, latest, state: getState(u, latest) };
  });

  const submittedCount = rows.filter((r) => r.state === "submitted" || r.state === "reviewed").length;
  const reviewed = rows.filter((r) => r.state === "reviewed");
  // Only tasks that have a score count towards the total and average
  const scored = reviewed.filter((r) => r.latest?.score != null);
  const totalScore = scored.reduce((sum, r) => sum + Number(r.latest.score), 0);
  const average = scored.length ? Math.round(totalScore / scored.length) : null;

  const stats = [
    { name: "Tasks reviewed", value: `${reviewed.length} / ${total}`, pct: (reviewed.length / total) * 100 },
    { name: "Total score", value: `${totalScore} / ${total * 100}`, pct: totalScore / total },
    { name: "Average score", value: average === null ? "-" : `${average}%`, pct: average ?? 0 },
  ];

  const sel = rows.find((r) => r.n === Number(task) && r.u);

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-5xl px-5 py-8">
        <Announcements />
        <Link href="/dashboard" className="text-sm font-semibold text-[#737373] hover:text-[#111]">
          ← Back to dashboard
        </Link>

        <header className="mt-3 flex flex-col-reverse items-start gap-5 rounded-3xl bg-[#111] px-6 py-8 text-white sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <div>
            <h1 className="text-2xl font-extrabold sm:text-3xl">{a.internships?.title}</h1>
            <p className="mt-2 text-sm text-gray-300">
              {submittedCount} of {total} tasks submitted
            </p>
          </div>
          <Ring value={submittedCount} max={total} dark />
        </header>

        {a.payment_status !== "verified" && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4">
            <p className="text-sm text-amber-900">
              {a.payment_status === "submitted"
                ? "Your payment is being verified. Tasks are unlocked after verification."
                : "Pay the program fee to get your tasks unlocked."}
            </p>
            <Link href={`/pay/${id}`} className="rounded-full bg-[#111] px-5 py-2 text-sm font-bold text-white">
              {a.payment_status === "submitted" ? "View status" : `Pay ₹${a.internships?.fee}`}
            </Link>
          </div>
        )}

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {stats.map((s) => (
            <div key={s.name} className="rounded-2xl border border-[#e5e7e4] p-5">
              <div className="text-sm text-[#737373]">{s.name}</div>
              <div className="mt-1 text-2xl font-extrabold">{s.value}</div>
              <div className="mt-3 h-1.5 rounded-full bg-gray-100">
                <div className="h-full rounded-full bg-[#7ed03b]" style={{ width: `${s.pct}%` }} />
              </div>
            </div>
          ))}
        </div>

        {reviewed.length === total && (
          <p className="mt-5 rounded-xl bg-[#e6f6d3] px-4 py-3 text-sm font-semibold text-[#2f6b0f]">
            You have completed all tasks. Your certificate will be available here soon.
          </p>
        )}

        <h2 className="mt-10 text-xl font-bold">Your tasks</h2>

        <ol className="mt-4">
          {rows.map(({ n, u, latest, state }) => {
            const card = (
              <div className={`rounded-2xl border border-[#e5e7e4] p-5 ${u ? "transition group-hover:border-[#6db52e] group-hover:bg-[#f7f8f6]" : "bg-[#f7f8f6] text-[#737373]"}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-bold">{u?.tasks?.title ?? `Task ${n}`}</h3>
                  <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${stateStyle[state]}`}>
                    {stateLabel[state]}
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-[#737373]">
                  {u ? (u.tasks?.description ?? "No description yet.") : "Locked until your mentor unlocks it."}
                </p>
                {u && (
                  <div className="mt-3 flex flex-wrap justify-between gap-2 text-sm">
                    <span>{u.deadline ? `Due ${fmtLong(u.deadline)}` : ""}</span>
                    <span className="font-bold text-[#3d6b12]">
                      {state === "reviewed" && latest?.score != null ? `Score ${latest.score}/100` : "View task"}
                    </span>
                  </div>
                )}
              </div>
            );

            return (
              <li key={n} className="relative flex gap-3 pb-4 sm:gap-5">
                {n < total && <span aria-hidden className="absolute bottom-0 left-[17px] top-9 w-0.5 bg-gray-200" />}
                <span
                  className={`relative mt-4 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${state === "reviewed" ? "bg-[#7ed03b]" : u ? "bg-[#111] text-white" : "bg-gray-200 text-[#737373]"}`}
                >
                  {state === "reviewed" ? "✓" : n}
                </span>
                {u ? (
                  <Link href={`${base}?task=${n}`} scroll={false} className="group block min-w-0 flex-1">
                    {card}
                  </Link>
                ) : (
                  <div className="min-w-0 flex-1">{card}</div>
                )}
              </li>
            );
          })}
        </ol>
      </main>

      {sel && (() => {
        const { n, u, latest, state } = sel;
        const canSubmit = state === "pending" || state === "changes";
        const hasFeedback = latest?.feedback && latest.status !== "submitted";

        return (
          <Drawer closeHref={base}>
            <div className="flex items-center gap-3 border-b border-gray-200 px-5 py-4">
              <Link
                href={base}
                scroll={false}
                aria-label="Close"
                className="flex h-9 w-9 items-center justify-center rounded-full text-xl transition hover:bg-gray-100"
              >
                ✕
              </Link>
              <span className="text-lg font-bold">Task {n}</span>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-8">
              <div className="rounded-2xl bg-[#111] p-5 text-white">
                <span className={`inline-block rounded-full border px-3 py-1 text-xs font-semibold ${stateStyle[state]}`}>
                  {stateLabel[state]}
                </span>
                <h2 className="mt-3 text-2xl font-extrabold">{u.tasks?.title ?? `Task ${n}`}</h2>
                {u.deadline && <p className="mt-2 text-sm text-gray-300">Due {fmtLong(u.deadline)}</p>}
              </div>

              <div className="mt-8">
                <div className={label}>Brief</div>
                <p className="mt-3 whitespace-pre-line break-words text-[15px] leading-relaxed text-gray-800">
                  {u.tasks?.description ?? "No description has been added yet."}
                </p>
              </div>

              {hasFeedback && (
                <div className="mt-8">
                  <div className={label}>Review</div>
                  <div className="mt-3 flex flex-col gap-4 rounded-2xl border border-gray-200 p-5 sm:flex-row sm:items-center">
                    {state === "reviewed" && latest?.score != null && <Ring value={latest.score} max={100} />}
                    <div className="min-w-0">
                      <div className="font-bold">Mentor feedback</div>
                      <p className="mt-1 whitespace-pre-line break-words leading-relaxed text-gray-700">{latest.feedback}</p>
                    </div>
                  </div>
                </div>
              )}

              {latest && (
                <div className="mt-8">
                  <div className={label}>{state === "changes" ? "Previous submission" : "Your submission"}</div>
                  <div className="mt-3 flex items-center gap-3 rounded-2xl border border-gray-200 p-3">
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-semibold">{hostOf(latest.content_url)}</div>
                      <div className="truncate text-xs text-gray-500">{latest.content_url}</div>
                    </div>
                    <a
                      href={latest.content_url ?? "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Open link"
                      className="shrink-0 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold transition hover:bg-gray-50"
                    >
                      Open ↗
                    </a>
                    <CopyButton text={latest.content_url ?? ""} />
                  </div>
                  {latest.notes && (
                    <p className="mt-3 whitespace-pre-line break-words text-sm text-gray-700">{latest.notes}</p>
                  )}
                  <p className="mt-3 text-xs text-gray-500">
                    Submitted on {fmtLong(latest.submitted_at)}.{" "}
                    {state === "reviewed" ? "Locked after review." : state === "submitted" ? "Awaiting review." : "Changes requested."}
                  </p>
                </div>
              )}

              {error && <p className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

              {canSubmit && (
                <div className="mt-8">
                  <div className={label}>{state === "changes" ? "Resubmit your work" : "Submit your work"}</div>
                  <form action={submitTask} className="mt-3 space-y-3">
                    <input type="hidden" name="application_id" value={id} />
                    <input type="hidden" name="task_id" value={u.task_id} />
                    <input type="hidden" name="day" value={n} />
                    <input
                      name="content_url"
                      type="url"
                      required
                      placeholder="Link to your work (Google Drive, GitHub, Vercel, etc.)"
                      className={field}
                    />
                    <textarea name="notes" rows={3} placeholder="Notes for your mentor (optional)" className={field} />
                    <button className="w-full rounded-full bg-[#7ed03b] px-8 py-3 text-sm font-bold transition hover:shadow-lg sm:w-auto">
                      {state === "changes" ? "Resubmit" : "Submit"}
                    </button>
                  </form>
                </div>
              )}

              {state === "missed" && (
                <p className="mt-8 rounded-xl bg-gray-100 px-4 py-3 text-sm text-gray-600">
                  The deadline for this task has passed. Please contact your mentor.
                </p>
              )}
            </div>
          </Drawer>
        );
      })()}
    </>
  );
}