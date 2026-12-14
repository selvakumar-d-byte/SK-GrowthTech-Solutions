import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import Drawer from "@/components/Drawer";
import CopyButton from "@/components/CopyButton";
import { createClient } from "@/lib/supabase/server";
import { submitTask } from "@/app/program/actions";
import {
  fmtDeadline,
  fmtLong,
  getState,
  hostOf,
  stateLabel,
  stateStyle,
} from "@/lib/task-ui";
import Announcements from "@/components/Announcements";

export const metadata = { title: "My program", robots: { index: false, follow: false } };

const label = "text-xs font-semibold uppercase tracking-widest text-gray-500";

function ScoreRing({ score }: { score: number }) {
  const r = 46;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-28 w-28 shrink-0">
      <svg viewBox="0 0 108 108" className="h-full w-full -rotate-90">
        <circle cx="54" cy="54" r={r} fill="none" strokeWidth="8" className="stroke-gray-100" />
        <circle
          cx="54"
          cy="54"
          r={r}
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          className="stroke-amber-400"
          strokeDasharray={c}
          strokeDashoffset={c - (c * score) / 100}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-extrabold leading-none">{score}</span>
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
  const totalScore = reviewed.reduce((sum, r) => sum + (r.latest?.score ?? 0), 0);
  const average = reviewed.length ? (totalScore / reviewed.length).toFixed(2) + "%" : "-";

  const sel = rows.find((r) => r.n === Number(task) && r.u);

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-8 sm:px-10">
        <Announcements />
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard"
            aria-label="Back to dashboard"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 text-lg transition hover:bg-gray-50"
          >
            ←
          </Link>
          <h1 className="text-2xl font-extrabold sm:text-3xl">{a.internships?.title}</h1>
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/dashboard"
            aria-label="Back to dashboard"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 text-lg transition hover:bg-gray-50"
          >
            ←
          </Link>
          <h1 className="text-2xl font-extrabold sm:text-3xl">{a.internships?.title}</h1>
        </div>

        {a.payment_status !== "verified" && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4">
            <p className="text-sm text-amber-900">
              {a.payment_status === "submitted"
                ? "Your payment is being verified. Tasks are unlocked after verification."
                : "Pay the program fee to get your tasks unlocked."}
            </p>
            <Link
              href={`/pay/${id}`}
              className="rounded-full bg-[#111] px-5 py-2 text-sm font-bold text-white"
            >
              {a.payment_status === "submitted" ? "View status" : `Pay ₹${a.internships?.fee}`}
            </Link>
          </div>
        )}

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-[#e3ecff] p-6">
            <div className="text-lg font-medium">Total Tasks Submitted</div>
            <div className="mt-2 text-3xl font-extrabold">{submittedCount} / {total}</div>
          </div>
          <div className="rounded-2xl bg-[#e4e5f2] p-6">
            <div className="text-lg font-medium">Total Score</div>
            <div className="mt-2 text-3xl font-extrabold">{totalScore.toFixed(2)} / {total * 100}</div>
          </div>
          <div className="rounded-2xl bg-[#fbf3dc] p-6">
            <div className="text-lg font-medium">Average Score Per Task</div>
            <div className="mt-2 text-3xl font-extrabold">{average}</div>
          </div>
        </div>

        {reviewed.length === total && (
          <p className="mt-6 rounded-xl bg-[#e6f6d3] px-4 py-3 text-sm font-semibold text-[#2f6b0f]">
            You have completed all tasks. Your certificate will be available here soon.
          </p>
        )}

        <h2 className="mt-10 text-2xl font-extrabold">List of Tasks ({total})</h2>

        <div className="mt-4 overflow-x-auto rounded-2xl border border-gray-200">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-base">
                <th className="px-5 py-4 font-bold">Title</th>
                <th className="px-5 py-4 font-bold">Description</th>
                <th className="px-5 py-4 font-bold">Score (100%)</th>
                <th className="px-5 py-4 font-bold">Task Status</th>
                <th className="px-5 py-4 font-bold">Last Date</th>
                <th className="px-5 py-4 font-bold">Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ n, u, latest, state }) => (
                <tr key={n} className="border-b border-gray-100 last:border-0">
                  <td className="px-5 py-5 font-medium">{u?.tasks?.title ?? `Task ${n}`}</td>
                  <td className="max-w-[280px] px-5 py-5 text-gray-600">
                    <span className="line-clamp-1">
                      {u ? (u.tasks?.description ?? "-") : "Locked until your mentor unlocks it."}
                    </span>
                  </td>
                  <td className="px-5 py-5 font-semibold">
                    {state === "reviewed" && latest?.score != null ? (
                      <span className="text-[#2f9e44]">{latest.score}%</span>
                    ) : (
                      "-"
                    )}
                  </td>
                  <td className="px-5 py-5">
                    <span
                      className={`inline-block rounded-md border px-3 py-1.5 text-xs font-semibold uppercase tracking-wide ${stateStyle[state]}`}
                    >
                      {stateLabel[state]}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-5 text-gray-700">
                    {u?.deadline ? fmtDeadline(u.deadline) : "-"}
                  </td>
                  <td className="px-5 py-5">
                    {u ? (
                      <Link
                        href={`${base}?task=${n}`}
                        scroll={false}
                        className="inline-block rounded-lg border border-gray-300 px-5 py-2 font-semibold transition hover:bg-gray-50"
                      >
                        View
                      </Link>
                    ) : (
                      <span className="inline-block cursor-not-allowed rounded-lg border border-gray-200 px-5 py-2 font-semibold text-gray-300">
                        View
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
              <span className="text-lg font-bold">Task</span>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-8">
              {/* Header card */}
              <div className="rounded-2xl border border-amber-100 bg-gradient-to-br from-amber-50 to-white p-5">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-xs font-bold uppercase tracking-widest text-amber-500">Task</span>
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${stateStyle[state]}`}
                  >
                    {stateLabel[state]}
                  </span>
                </div>
                <h2 className="mt-2 text-2xl font-extrabold">{u.tasks?.title ?? `Task ${n}`}</h2>
                {u.deadline && (
                  <div className="mt-4 inline-block rounded-lg bg-white px-3 py-2 text-sm text-gray-700 ring-1 ring-black/5">
                    Due {fmtLong(u.deadline)}
                  </div>
                )}
              </div>

              {/* Brief */}
              <div className="mt-8">
                <div className={label}>Brief</div>
                <p className="mt-3 whitespace-pre-line break-words text-[15px] leading-relaxed text-gray-800">
                  {u.tasks?.description ?? "No description has been added yet."}
                </p>
              </div>

              {/* Review */}
              {hasFeedback && (
                <div className="mt-8">
                  <div className={label}>Review</div>
                  <div className="mt-3 flex flex-col gap-4 rounded-2xl border border-gray-200 p-5 sm:flex-row sm:items-center">
                    {state === "reviewed" && latest?.score != null && (
                      <div className="flex flex-col items-center gap-1">
                        <ScoreRing score={latest.score} />
                        <span className="text-xs text-gray-500">Score / 100</span>
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="font-bold">Mentor feedback</div>
                      <p className="mt-1 whitespace-pre-line break-words leading-relaxed text-gray-700">
                        {latest.feedback}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Submission */}
              {latest && (
                <div className="mt-8">
                  <div className={label}>
                    {state === "changes" ? "Previous submission" : "Your submission"}
                  </div>
                  <div className="mt-3 flex items-center gap-3 rounded-2xl border border-gray-200 p-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-xs font-bold text-amber-600">
                      URL
                    </div>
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
                    Submitted on {fmtLong(latest.submitted_at)} ·{" "}
                    {state === "reviewed"
                      ? "Locked after review"
                      : state === "submitted"
                        ? "Awaiting review"
                        : "Changes requested"}
                  </p>
                </div>
              )}

              {error && (
                <p className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
              )}

              {/* Submit form */}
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
                      className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#6db52e]"
                    />
                    <textarea
                      name="notes"
                      rows={3}
                      placeholder="Notes for your mentor (optional)"
                      className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#6db52e]"
                    />
                    <button className="w-full rounded-full bg-[#7ed03b] px-8 py-3 text-sm font-bold transition hover:-translate-y-0.5 hover:shadow-lg sm:w-auto">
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