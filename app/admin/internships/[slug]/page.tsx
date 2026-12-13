import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { setApplicationStatus } from "@/app/admin/actions";
import { Avatar, Pill, StatCard, paymentLabel } from "@/components/ui";
import ApproveForm from "@/components/ApproveForm";

const tabs = [
    ["all", "All"],
    ["pending", "Pending"],
    ["approved", "Approved"],
    ["rejected", "Rejected"],
] as const;

function StatusForm({ id, value, label, primary }: { id: string; value: string; label: string; primary?: boolean }) {
    return (
        <form action={setApplicationStatus}>
            <input type="hidden" name="application_id" value={id} />
            <input type="hidden" name="status" value={value} />
            <button
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${primary ? "bg-[#7ed03b] hover:brightness-95" : "border border-gray-300 text-gray-700 hover:bg-gray-50"
                    }`}
            >
                {label}
            </button>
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
    const { data: activeBatches } = await supabase
        .from("batches")
        .select("id, name")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

    const [{ data: tasks }, { data: appsData }, { data: links }] = await Promise.all([
        supabase.from("tasks").select("day_number, title").eq("internship_id", internship.id).order("day_number"),
        supabase
            .from("applications")
            .select("id, status, payment_status, applied_at, batch_id, batches(name), profiles(full_name, college, course, year, phone)")
            .eq("internship_id", internship.id)
            .order("applied_at", { ascending: false }),
        supabase.from("mentor_internships").select("mentor_id, can_view_details").eq("internship_id", internship.id),
    ]);

    const apps: any[] = appsData ?? [];
    const mentorIds = (links ?? []).map((l) => l.mentor_id);
    const { data: mentorRows } = mentorIds.length
        ? await supabase.from("profiles").select("id, full_name").in("id", mentorIds)
        : { data: [] as any[] };
    const mentorName = new Map((mentorRows ?? []).map((m: any) => [m.id, m.full_name]));

    const appIds = apps.map((a) => a.id);
    const { data: doneRows } = appIds.length
        ? await supabase
            .from("submissions")
            .select("application_id, task_id")
            .eq("status", "approved")
            .in("application_id", appIds)
        : { data: [] as any[] };

    const done = new Map<string, Set<string>>();
    (doneRows ?? []).forEach((r: any) => {
        const set = done.get(r.application_id) ?? new Set<string>();
        set.add(r.task_id);
        done.set(r.application_id, set);
    });

    const count = (s: string) => (s === "all" ? apps.length : apps.filter((a) => a.status === s).length);
    const list = status === "all" ? apps : apps.filter((a) => a.status === status);
    const total = internship.duration_days ?? 7;
    const completed = apps.filter((a) => (done.get(a.id)?.size ?? 0) >= total).length;

    return (
        <div className="space-y-6">
            <Link href="/admin/internships" className="text-sm font-semibold text-gray-500 hover:text-gray-900">
                ← All internships
            </Link>

            <div className="rounded-2xl border border-gray-200 bg-white p-6">
                <h1 className="text-2xl font-extrabold tracking-tight">{internship.title}</h1>
                <p className="mt-1 text-sm text-gray-600">{internship.description}</p>
                <p className="mt-2 text-sm text-gray-500">
                    {internship.duration_days} days · ₹{internship.fee}
                </p>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <StatCard label="Applications" value={apps.length} />
                <StatCard label="Pending" value={count("pending")} />
                <StatCard label="Approved" value={count("approved")} />
                <StatCard label="Completed all tasks" value={completed} />
            </div>

            <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
                {/* Students */}
                <section className="rounded-2xl border border-gray-200 bg-white">
                    <div className="flex flex-wrap gap-2 border-b border-gray-200 p-4">
                        {tabs.map(([key, label]) => (
                            <Link
                                key={key}
                                href={`/admin/internships/${slug}?status=${key}`}
                                className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${status === key ? "bg-[#111] text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                                    }`}
                            >
                                {label} <span className="opacity-60">{count(key)}</span>
                            </Link>
                        ))}
                    </div>

                    {list.length === 0 ? (
                        <div className="px-6 py-16 text-center text-gray-500">No students in this view.</div>
                    ) : (
                        <div className="divide-y divide-gray-100">
                            {list.map((a) => {
                                const n = done.get(a.id)?.size ?? 0;
                                return (
                                    <div key={a.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                                        <Avatar name={a.profiles?.full_name} />
                                        <div className="min-w-0 flex-1 basis-52">
                                            <div className="font-semibold">{a.profiles?.full_name}</div>
                                            <div className="text-xs text-gray-500">
                                                {a.profiles?.college} · {a.profiles?.course}, {a.profiles?.year}
                                            </div>
                                            <div className="text-xs text-gray-400">{a.profiles?.phone}</div>
                                        </div>

                                        <div className="flex flex-col items-start gap-1.5">
                                            <Pill tone={a.status}>{a.status}</Pill>
                                            <Pill tone={a.payment_status}>{paymentLabel[a.payment_status]}</Pill>
                                            {a.status === "approved" && (
                                                <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700">
                                                    {a.batches?.name ?? "No batch"}
                                                </span>
                                            )}
                                        </div>

                                        {a.status === "approved" && (
                                            <div className="w-32">
                                                <div className="flex justify-between text-xs font-semibold text-gray-600">
                                                    <span>Progress</span>
                                                    <span>
                                                        {n}/{total}
                                                    </span>
                                                </div>
                                                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-gray-100">
                                                    <div className="h-full rounded-full bg-[#7ed03b]" style={{ width: `${(n / total) * 100}%` }} />
                                                </div>
                                            </div>
                                        )}

                                        <div className="flex flex-wrap items-center gap-2">
                                            {a.status !== "approved" && (
                                                <ApproveForm
                                                    applicationId={a.id}
                                                    batches={activeBatches ?? []}
                                                    defaultBatchId={activeBatches?.[0]?.id ?? null}
                                                />
                                            )}
                                            {a.status === "pending" && <StatusForm id={a.id} value="rejected" label="Reject" />}
                                            {a.status === "approved" && (
                                                <Link
                                                    href={`/manage/${a.id}`}
                                                    className="rounded-lg bg-[#111] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-black/80"
                                                >
                                                    Manage →
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* Side: mentors and tasks */}
                <div className="space-y-6">
                    <section className="rounded-2xl border border-gray-200 bg-white p-5">
                        <div className="flex items-center justify-between">
                            <h2 className="font-bold">Mentors</h2>
                            <Link href="/admin/mentors" className="text-xs font-semibold text-[#2f6b0f]">
                                Manage →
                            </Link>
                        </div>
                        {!links?.length ? (
                            <p className="mt-3 text-sm text-gray-500">No mentor assigned yet.</p>
                        ) : (
                            <ul className="mt-3 space-y-3">
                                {links.map((l) => (
                                    <li key={l.mentor_id} className="flex items-center gap-3">
                                        <Avatar name={mentorName.get(l.mentor_id)} size="sm" />
                                        <div className="min-w-0">
                                            <div className="truncate text-sm font-semibold">{mentorName.get(l.mentor_id)}</div>
                                            <div className="text-xs text-gray-500">
                                                Contact details {l.can_view_details ? "visible" : "hidden"}
                                            </div>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>

                    <section className="rounded-2xl border border-gray-200 bg-white p-5">
                        <h2 className="font-bold">Tasks</h2>
                        <ul className="mt-3 space-y-2">
                            {(tasks ?? []).map((t) => (
                                <li key={t.day_number} className="flex items-center gap-3 text-sm">
                                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gray-100 text-xs font-bold">
                                        {t.day_number}
                                    </span>
                                    {t.title}
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
            </div>
        </div>
    );
}