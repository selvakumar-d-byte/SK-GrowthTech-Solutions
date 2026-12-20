import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { fetchAllRows } from "@/lib/fetch-all";
import { setApplicationStatus } from "@/app/admin/actions";
import ApproveForm from "@/components/ApproveForm";
import SubmitButton from "@/components/SubmitButton";
import { Avatar, EmptyState, Pill, ProgressBar, StatCard, paymentLabel } from "@/components/ui";
import { btn, ui } from "@/lib/admin-ui";

const tabs = [
  ["all", "All"],
  ["pending", "Pending"],
  ["approved", "Approved"],
  ["rejected", "Rejected"],
] as const;

function chunk<T>(arr: T[], size: number) {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

function RejectForm({ id }: { id: string }) {
  return (
    <form action={setApplicationStatus}>
      <input type="hidden" name="application_id" value={id} />
      <input type="hidden" name="status" value="rejected" />
      <SubmitButton pendingText="Saving..." className={btn("danger")}>
        Reject
      </SubmitButton>
    </form>
  );
}

export default async function InternshipDetail({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ status?: string }>;
}) {
  const { slug } = await params;
  const { status = "all" } = await searchParams;
  const supabase = await createClient();

  const { data: internship } = await supabase
    .from("internships")
    .select("id, title, description, fee, duration_days")
    .eq("slug", slug)
    .maybeSingle();
  if (!internship) notFound();

  const [{ data: tasks }, apps, { data: links }, { data: activeBatches }] = await Promise.all([
    supabase.from("tasks").select("day_number, title").eq("internship_id", internship.id).order("day_number"),
    fetchAllRows<any>((from, to) =>
      supabase
        .from("applications")
        .select(
          "id, status, payment_status, applied_at, batch_id, batches(name), profiles(full_name, college, course, year, phone)"
        )
        .eq("internship_id", internship.id)
        .order("applied_at", { ascending: false })
        .order("id")
        .range(from, to)
    ),
    supabase.from("mentor_internships").select("mentor_id, can_view_details").eq("internship_id", internship.id),
    supabase.from("batches").select("id, name").eq("is_active", true).order("created_at", { ascending: false }),
  ]);

  const mentorIds = (links ?? []).map((l) => l.mentor_id);
  const { data: mentorRows } = mentorIds.length
    ? await supabase.from("profiles").select("id, full_name").in("id", mentorIds)
    : { data: [] as any[] };
  const mentorName = new Map((mentorRows ?? []).map((m: any) => [m.id, m.full_name]));

  const done = new Map<string, Set<string>>();
  for (const part of chunk(
    apps.map((a) => a.id as string),
    100
  )) {
    const { data } = await supabase
      .from("submissions")
      .select("application_id, task_id")
      .eq("status", "approved")
      .in("application_id", part);
    (data ?? []).forEach((r) => {
      const set = done.get(r.application_id) ?? new Set<string>();
      set.add(r.task_id);
      done.set(r.application_id, set);
    });
  }

  const count = (s: string) => (s === "all" ? apps.length : apps.filter((a) => a.status === s).length);
  const list = status === "all" ? apps : apps.filter((a) => a.status === status);
  const total = internship.duration_days ?? 7;
  const completed = apps.filter((a) => (done.get(a.id)?.size ?? 0) >= total).length;
  const batches = activeBatches ?? [];

  return (
    <div className="space-y-6">
      <Link
        href="/admin/internships"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#737373] transition hover:text-[#171717]"
      >
        ← All internships
      </Link>

      {/* Overview */}
      <section className={`${ui.card} p-5 sm:p-6`}>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#171717]">{internship.title}</h1>
        <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-[#737373]">{internship.description}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Pill tone="neutral">{internship.duration_days} days</Pill>
          <Pill tone="neutral">₹{internship.fee}</Pill>
          <Pill tone="neutral">
            {mentorIds.length} mentor{mentorIds.length === 1 ? "" : "s"}
          </Pill>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Applications" value={apps.length} />
        <StatCard label="Pending" value={count("pending")} hint={count("pending") ? "Needs your decision" : undefined} />
        <StatCard label="Approved" value={count("approved")} />
        <StatCard label="Completed all tasks" value={completed} tone={completed ? "green" : "default"} />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* Students */}
        <section className={`${ui.card} overflow-hidden`}>
          <div className="border-b border-[#E5E7E4] p-4">
            <div className="inline-flex max-w-full flex-wrap gap-1 rounded-xl bg-[#F3F4F1] p-1">
              {tabs.map(([key, label]) => (
                <Link
                  key={key}
                  href={`/admin/internships/${slug}?status=${key}`}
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
          </div>

          {list.length === 0 ? (
            <EmptyState title="No students in this view" description="Applications for this internship will appear here." />
          ) : (
            <div className="divide-y divide-[#EEF0EC]">
              {list.map((a) => {
                const n = done.get(a.id)?.size ?? 0;
                return (
                  <div key={a.id} className="px-5 py-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <Avatar name={a.profiles?.full_name} />
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-[#171717]">{a.profiles?.full_name}</div>
                          <div className="truncate text-xs text-[#737373]">
                            {a.profiles?.college} · {a.profiles?.course}, {a.profiles?.year}
                          </div>
                          <div className="text-xs text-[#A3A3A3]">{a.profiles?.phone}</div>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Pill tone={a.status}>{a.status}</Pill>
                        <Pill tone={a.payment_status}>{paymentLabel[a.payment_status]}</Pill>
                        {a.status === "approved" && <Pill tone="neutral">{a.batches?.name ?? "No batch"}</Pill>}
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-3 sm:justify-between">
                      {a.status === "approved" && (
                        <div className="w-full sm:w-56">
                          <div className="flex justify-between text-xs font-semibold text-[#737373]">
                            <span>Progress</span>
                            <span>
                              {n}/{total}
                            </span>
                          </div>
                          <ProgressBar value={n} max={total} className="mt-1.5" />
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
                        {a.status !== "approved" && (
                          <ApproveForm applicationId={a.id} batches={batches} defaultBatchId={batches[0]?.id ?? null} />
                        )}
                        {a.status === "pending" && <RejectForm id={a.id} />}
                        {a.status === "approved" && (
                          <Link href={`/manage/${a.id}`} className={btn("primary")}>
                            Manage →
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Side column */}
        <div className="space-y-6">
          <section className={`${ui.card} p-5`}>
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-[#171717]">Mentors</h2>
              <Link href="/admin/mentors" className="text-xs font-semibold text-[#2F6B0F] hover:underline">
                Manage →
              </Link>
            </div>
            {!links?.length ? (
              <p className="mt-3 text-sm text-[#737373]">No mentor assigned yet.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {links.map((l) => (
                  <li key={l.mentor_id} className="flex items-center gap-3">
                    <Avatar name={mentorName.get(l.mentor_id)} size="sm" />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-[#171717]">{mentorName.get(l.mentor_id)}</div>
                      <div className="text-xs text-[#737373]">
                        Contact details {l.can_view_details ? "visible" : "hidden"}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className={`${ui.card} p-5`}>
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-[#171717]">Tasks</h2>
              <Link
                href={`/admin/tasks?internship=${slug}`}
                className="text-xs font-semibold text-[#2F6B0F] hover:underline"
              >
                Edit →
              </Link>
            </div>
            <ol className="mt-4 space-y-2.5">
              {(tasks ?? []).map((t) => (
                <li key={t.day_number} className="flex items-center gap-3 text-sm">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F3F4F1] text-xs font-bold">
                    {t.day_number}
                  </span>
                  <span className="min-w-0 truncate text-[#171717]">{t.title}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}