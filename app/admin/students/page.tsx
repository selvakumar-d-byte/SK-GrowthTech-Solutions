import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { fetchAllRows } from "@/lib/fetch-all";
import { listAllUsers } from "@/lib/auth-users";
import Drawer from "@/components/Drawer";
import DangerZone from "@/components/DangerZone";
import { Alert, Avatar, EmptyState, PageHeader, Pill, ProgressBar, StatCard, paymentLabel } from "@/components/ui";
import { btn, ui } from "@/lib/admin-ui";

const chip: Record<string, string> = {
  approved: "bg-[#E6F6D3] text-[#2F6B0F]",
  pending: "bg-amber-50 text-amber-700",
  rejected: "bg-red-50 text-red-700",
};

const fmtDate = (d?: string | null) =>
  d
    ? new Date(d).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      })
    : "-";

const isBanned = (until?: string | null) => !!until && new Date(until) > new Date();

function Internships({ list }: { list: any[] }) {
  if (!list?.length) return <span className="text-xs text-[#A3A3A3]">Not applied</span>;
  return (
    <div className="flex flex-wrap gap-1.5">
      {list.map((a: any) => (
        <span key={a.id} className={`rounded-full px-2.5 py-1 text-xs font-semibold ${chip[a.status]}`}>
          {a.internships?.title?.replace(" Internship", "")}
        </span>
      ))}
    </div>
  );
}

export default async function StudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; student?: string; ok?: string; error?: string }>;
}) {
  const { q = "", student: selectedId, ok, error } = await searchParams;
  const supabase = await createClient();
  const admin = createAdminClient();

  const [all, authUsers] = await Promise.all([
    fetchAllRows<any>((from, to) =>
      supabase
        .from("profiles")
        .select("id, full_name, phone, college, course, year, created_at, applications(id, status, internships(title))")
        .eq("role", "student")
        .order("created_at", { ascending: false })
        .order("id")
        .range(from, to)
    ),
    listAllUsers(admin),
  ]);

  const userById = new Map(authUsers.map((u) => [u.id, u]));
  const emailOf = (id: string) => userById.get(id)?.email ?? "";
  const bannedOf = (id: string) => isBanned(userById.get(id)?.bannedUntil);

  const needle = q.trim().toLowerCase();
  const students = all.filter((s) => {
    if (!needle) return true;
    const hay = `${s.full_name ?? ""} ${s.college ?? ""} ${s.phone ?? ""} ${emailOf(s.id)}`.toLowerCase();
    return hay.includes(needle);
  });

  const enrolled = all.filter((s) => s.applications?.some((a: any) => a.status === "approved")).length;
  const noApp = all.filter((s) => !s.applications?.length).length;
  const bannedCount = all.filter((s) => bannedOf(s.id)).length;

  const baseHref = `/admin/students${q ? `?q=${encodeURIComponent(q)}` : ""}`;
  const viewHref = (id: string) => `/admin/students?${q ? `q=${encodeURIComponent(q)}&` : ""}student=${id}`;

  // Selected student (drawer)
  const sel: any = selectedId ? all.find((s) => s.id === selectedId) : null;
  let apps: any[] = [];
  let approvedSubs: any[] = [];

  if (sel) {
    const { data: appsData } = await supabase
      .from("applications")
      .select("id, status, payment_status, applied_at, internships(title, fee, duration_days)")
      .eq("student_id", sel.id)
      .order("applied_at", { ascending: false });
    apps = appsData ?? [];

    const ids = apps.map((a) => a.id);
    if (ids.length) {
      const { data: subs } = await supabase
        .from("submissions")
        .select("application_id, task_id, score")
        .eq("status", "approved")
        .in("application_id", ids);
      approvedSubs = subs ?? [];
    }
  }
  const selUser = sel ? userById.get(sel.id) : null;
  const selBanned = sel ? bannedOf(sel.id) : false;

  return (
    <>
      <div className="space-y-6">
        <PageHeader title="Students" subtitle="Everyone who has registered on the platform." />

        {error && <Alert tone="error">{error}</Alert>}
        {ok && <Alert tone="success">{ok}</Alert>}

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Registered students" value={all.length} />
          <StatCard label="Enrolled in an internship" value={enrolled} />
          <StatCard label="Not applied yet" value={noApp} />
          <StatCard label="Banned" value={bannedCount} />
        </div>

        <div className={`${ui.card} overflow-hidden`}>
          <form
            action="/admin/students"
            className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 border-b border-[#E5E7E4] p-4 sm:max-w-lg"
          >
            <input name="q" defaultValue={q} placeholder="Search name, college, phone or email" className={ui.input} />
            <button className={btn("primary", "h-10 px-5")}>Search</button>
          </form>

          {students.length === 0 ? (
            <EmptyState
              title="No students found"
              description={needle ? "Try a different search term." : "Registered students will appear here."}
            />
          ) : (
            <>
              {/* Mobile: cards */}
              <div className="divide-y divide-[#EEF0EC] md:hidden">
                {students.map((s) => (
                  <div key={s.id} className="p-4">
                    <div className="flex items-start gap-3">
                      <Avatar name={s.full_name} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-[#171717]">{s.full_name}</span>
                          {bannedOf(s.id) && <Pill tone="rejected">Banned</Pill>}
                        </div>
                        <div className="text-xs text-[#737373]">
                          {s.college} · {s.course}, {s.year}
                        </div>
                        <div className="mt-1 break-all text-xs text-[#525252]">{emailOf(s.id)}</div>
                        <div className="text-xs text-[#737373]">{s.phone}</div>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <Internships list={s.applications} />
                      <Link href={viewHref(s.id)} scroll={false} className={btn("secondary")}>
                        View →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>

              {/* Tablet and desktop: table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[860px] text-left text-sm">
                  <thead className="bg-[#FAFAF8]">
                    <tr>
                      <th className={ui.th}>Student</th>
                      <th className={ui.th}>Contact</th>
                      <th className={ui.th}>Internships</th>
                      <th className={ui.th}>Registered</th>
                      <th className={`${ui.th} text-right`}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((s) => (
                      <tr key={s.id} className="border-t border-[#EEF0EC] transition hover:bg-[#FAFBF9]">
                        <td className={ui.td}>
                          <div className="flex items-center gap-3">
                            <Avatar name={s.full_name} />
                            <div className="min-w-0 max-w-[240px]">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="truncate font-semibold text-[#171717]">{s.full_name}</span>
                                {bannedOf(s.id) && <Pill tone="rejected">Banned</Pill>}
                              </div>
                              <div className="truncate text-xs text-[#737373]">
                                {s.college} · {s.course}, {s.year}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className={ui.td}>
                          <div className="max-w-[240px] break-all text-[#525252]">{emailOf(s.id)}</div>
                          <div className="text-xs text-[#737373]">{s.phone}</div>
                        </td>
                        <td className={ui.td}>
                          <Internships list={s.applications} />
                        </td>
                        <td className={`${ui.td} whitespace-nowrap text-[#525252]`}>{fmtDate(s.created_at)}</td>
                        <td className={`${ui.td} text-right`}>
                          <Link href={viewHref(s.id)} scroll={false} className={btn("secondary")}>
                            View →
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>

      {sel && (
        <Drawer closeHref={baseHref}>
          <div className="flex items-center gap-3 border-b border-[#E5E7E4] px-5 py-4">
            <Link
              href={baseHref}
              scroll={false}
              aria-label="Close"
              className="flex h-9 w-9 items-center justify-center rounded-full text-xl transition hover:bg-[#F3F4F1]"
            >
              ✕
            </Link>
            <span className="text-lg font-bold">Student</span>
          </div>

          <div className="flex-1 space-y-6 overflow-y-auto bg-[#F7F8F6] px-5 py-6 sm:px-8">
            <div className={`${ui.card} p-5`}>
              <div className="flex items-center gap-4">
                <Avatar name={sel.full_name} size="lg" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-extrabold tracking-tight">{sel.full_name}</h2>
                    {selBanned && <Pill tone="rejected">Banned</Pill>}
                  </div>
                  <p className="text-sm text-[#525252]">
                    {sel.college} · {sel.course}, {sel.year}
                  </p>
                </div>
              </div>

              <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                {(
                  [
                    ["Email", selUser?.email ?? "-"],
                    ["Phone", sel.phone ?? "-"],
                    ["College", sel.college ?? "-"],
                    ["Course", sel.course ?? "-"],
                    ["Year", sel.year ?? "-"],
                    ["Registered", fmtDate(sel.created_at)],
                    ["Last login", fmtDate(selUser?.lastSignInAt)],
                  ] as [string, string][]
                ).map(([k, v]) => (
                  <div key={k} className="min-w-0">
                    <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#A3A3A3]">{k}</dt>
                    <dd className="mt-1 break-words text-sm font-medium text-[#171717]">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <StatCard label="Applied" value={apps.length} />
              <StatCard label="Approved" value={apps.filter((a) => a.status === "approved").length} />
              <StatCard label="Paid" value={apps.filter((a) => a.payment_status === "verified").length} />
            </div>

            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#737373]">Applications</div>

              {apps.length === 0 ? (
                <div className={`${ui.card} mt-3 border-dashed`}>
                  <EmptyState title="No applications" description="This student has not applied to any internship yet." />
                </div>
              ) : (
                <div className="mt-3 space-y-3">
                  {apps.map((a) => {
                    const mine = approvedSubs.filter((x) => x.application_id === a.id);
                    const total = a.internships?.duration_days ?? 7;
                    const n = new Set(mine.map((x) => x.task_id)).size;
                    const avg = mine.length
                      ? (mine.reduce((sum, x) => sum + (x.score ?? 0), 0) / mine.length).toFixed(1) + "%"
                      : "-";

                    return (
                      <div key={a.id} className={`${ui.card} p-4`}>
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-bold text-[#171717]">{a.internships?.title}</div>
                            <div className="mt-0.5 text-xs text-[#737373]">
                              Applied {fmtDate(a.applied_at)} · ₹{a.internships?.fee}
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <Pill tone={a.status}>{a.status}</Pill>
                            <Pill tone={a.payment_status}>{paymentLabel[a.payment_status]}</Pill>
                          </div>
                        </div>

                        {a.status === "approved" && (
                          <div className="mt-4">
                            <div className="flex justify-between text-xs font-semibold text-[#737373]">
                              <span>Progress</span>
                              <span>
                                {n}/{total} reviewed · avg {avg}
                              </span>
                            </div>
                            <ProgressBar value={n} max={total} className="mt-1.5" />
                            <Link href={`/manage/${a.id}`} className={`${btn("primary")} mt-4`}>
                              Manage tasks →
                            </Link>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <DangerZone studentId={sel.id} name={sel.full_name ?? "this student"} banned={selBanned} q={q} />
          </div>
        </Drawer>
      )}
    </>
  );
}