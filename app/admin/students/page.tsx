import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import Drawer from "@/components/Drawer";
import DangerZone from "@/components/DangerZone";
import { Avatar, PageHeader, Pill, StatCard, paymentLabel } from "@/components/ui";

const chip: Record<string, string> = {
  approved: "bg-[#e6f6d3] text-[#2f6b0f]",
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

export default async function StudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; student?: string; ok?: string; error?: string }>;
}) {
  const { q = "", student: selectedId, ok, error } = await searchParams;
  const supabase = await createClient();

  const { data } = await supabase
    .from("profiles")
    .select("id, full_name, phone, college, course, year, created_at, applications(id, status, internships(title))")
    .eq("role", "student")
    .order("created_at", { ascending: false });

  const admin = createAdminClient();
  const { data: list } = await admin.auth.admin.listUsers({ perPage: 200 });
  const emailById = new Map((list?.users ?? []).map((u) => [u.id, u.email ?? ""]));
  const bannedById = new Map(
    (list?.users ?? []).map((u) => [u.id, isBanned((u as any).banned_until)])
  );

  const all: any[] = data ?? [];
  const needle = q.trim().toLowerCase();
  const students = all.filter((s) => {
    if (!needle) return true;
    const hay = `${s.full_name ?? ""} ${s.college ?? ""} ${s.phone ?? ""} ${emailById.get(s.id) ?? ""}`.toLowerCase();
    return hay.includes(needle);
  });

  const enrolled = all.filter((s) => s.applications?.some((a: any) => a.status === "approved")).length;
  const noApp = all.filter((s) => !s.applications?.length).length;
  const bannedCount = all.filter((s) => bannedById.get(s.id)).length;

  const baseHref = `/admin/students${q ? `?q=${encodeURIComponent(q)}` : ""}`;
  const viewHref = (id: string) =>
    `/admin/students?${q ? `q=${encodeURIComponent(q)}&` : ""}student=${id}`;

  // Selected student (drawer)
  const sel: any = selectedId ? all.find((s) => s.id === selectedId) : null;
  let apps: any[] = [];
  let approvedSubs: any[] = [];
  let authUser: any = null;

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

    const { data: u } = await admin.auth.admin.getUserById(sel.id);
    authUser = u?.user ?? null;
  }

  const selBanned = sel ? isBanned(authUser?.banned_until) : false;

  return (
    <>
      <div className="space-y-6">
        <PageHeader title="Students" subtitle="Everyone who has registered on the platform." />

        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        {ok && <p className="rounded-xl bg-[#e6f6d3] px-4 py-3 text-sm text-[#2f6b0f]">{ok}</p>}

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Registered students" value={all.length} />
          <StatCard label="Enrolled in an internship" value={enrolled} />
          <StatCard label="Not applied yet" value={noApp} />
          <StatCard label="Banned" value={bannedCount} />
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white">
          <form action="/admin/students" className="flex gap-2 border-b border-gray-200 p-4">
            <input
              name="q"
              defaultValue={q}
              placeholder="Search name, college, phone or email"
              className="w-full max-w-sm rounded-xl border border-gray-300 px-4 py-2 text-sm outline-none focus:border-[#6db52e]"
            />
            <button className="rounded-xl bg-[#111] px-4 py-2 text-sm font-semibold text-white">Search</button>
          </form>

          {students.length === 0 ? (
            <div className="px-6 py-16 text-center text-gray-500">No students found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Student</th>
                    <th className="px-5 py-3 font-semibold">Contact</th>
                    <th className="px-5 py-3 font-semibold">Internships</th>
                    <th className="px-5 py-3 font-semibold">Registered</th>
                    <th className="px-5 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => (
                    <tr key={s.id} className="border-t border-gray-100 align-top">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar name={s.full_name} />
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-semibold">{s.full_name}</span>
                              {bannedById.get(s.id) && (
                                <span className="rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700 ring-1 ring-inset ring-red-200">
                                  Banned
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-gray-500">
                              {s.college} · {s.course}, {s.year}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        <div>{emailById.get(s.id)}</div>
                        <div className="text-xs text-gray-500">{s.phone}</div>
                      </td>
                      <td className="px-5 py-4">
                        {!s.applications?.length ? (
                          <span className="text-xs text-gray-400">Not applied</span>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {s.applications.map((a: any) => (
                              <span
                                key={a.id}
                                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${chip[a.status]}`}
                              >
                                {a.internships?.title?.replace(" Internship", "")}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-gray-600">{fmtDate(s.created_at)}</td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          href={viewHref(s.id)}
                          scroll={false}
                          className="rounded-lg border border-gray-300 px-3.5 py-2 text-xs font-semibold transition hover:bg-gray-50"
                        >
                          View →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {sel && (
        <Drawer closeHref={baseHref}>
          <div className="flex items-center gap-3 border-b border-gray-200 px-5 py-4">
            <Link
              href={baseHref}
              scroll={false}
              aria-label="Close"
              className="flex h-9 w-9 items-center justify-center rounded-full text-xl transition hover:bg-gray-100"
            >
              ✕
            </Link>
            <span className="text-lg font-bold">Student</span>
          </div>

          <div className="flex-1 space-y-6 overflow-y-auto px-5 py-6 sm:px-8">
            {/* Profile */}
            <div className="rounded-2xl border border-gray-200 p-5">
              <div className="flex items-center gap-4">
                <Avatar name={sel.full_name} size="lg" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-extrabold tracking-tight">{sel.full_name}</h2>
                    {selBanned && (
                      <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700 ring-1 ring-inset ring-red-200">
                        Banned
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">
                    {sel.college} · {sel.course}, {sel.year}
                  </p>
                </div>
              </div>

              <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                {(
                  [
                    ["Email", authUser?.email ?? "-"],
                    ["Phone", sel.phone ?? "-"],
                    ["College", sel.college ?? "-"],
                    ["Course", sel.course ?? "-"],
                    ["Year", sel.year ?? "-"],
                    ["Registered", fmtDate(sel.created_at)],
                    ["Last login", fmtDate(authUser?.last_sign_in_at)],
                  ] as [string, string][]
                ).map(([k, v]) => (
                  <div key={k} className="min-w-0">
                    <dt className="text-xs font-semibold uppercase tracking-widest text-gray-400">{k}</dt>
                    <dd className="mt-1 break-words text-sm font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Stats */}
            <div className="grid gap-3 sm:grid-cols-3">
              <StatCard label="Applied" value={apps.length} />
              <StatCard label="Approved" value={apps.filter((a) => a.status === "approved").length} />
              <StatCard label="Paid" value={apps.filter((a) => a.payment_status === "verified").length} />
            </div>

            {/* Applications */}
            <div>
              <div className="text-xs font-semibold uppercase tracking-widest text-gray-500">Applications</div>

              {apps.length === 0 ? (
                <div className="mt-3 rounded-2xl border border-dashed border-gray-300 px-5 py-10 text-center text-sm text-gray-500">
                  This student has not applied to any internship yet.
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
                      <div key={a.id} className="rounded-2xl border border-gray-200 p-4">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-bold">{a.internships?.title}</div>
                            <div className="mt-0.5 text-xs text-gray-500">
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
                            <div className="flex justify-between text-xs font-semibold text-gray-600">
                              <span>Progress</span>
                              <span>
                                {n}/{total} reviewed · avg {avg}
                              </span>
                            </div>
                            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-gray-100">
                              <div
                                className="h-full rounded-full bg-[#7ed03b]"
                                style={{ width: `${(n / total) * 100}%` }}
                              />
                            </div>
                            <Link
                              href={`/manage/${a.id}`}
                              className="mt-4 inline-block rounded-lg bg-[#111] px-4 py-2 text-xs font-semibold text-white transition hover:bg-black/80"
                            >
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

            {/* Danger zone */}
            <DangerZone studentId={sel.id} name={sel.full_name ?? "this student"} banned={selBanned} q={q} />
          </div>
        </Drawer>
      )}
    </>
  );
}