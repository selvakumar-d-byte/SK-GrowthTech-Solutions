import { requireStaffPage } from "@/lib/staff";
import { PageHeader, StatCard } from "@/components/ui";
import { bulkUnlock } from "@/app/manage/bulk-actions";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const input = "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#6db52e]";
const lab = "mb-1.5 block text-xs font-semibold uppercase tracking-widest text-gray-500";

export default async function BulkUnlockPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const { supabase, user, profile } = await requireStaffPage(["admin", "mentor"], "/manage/bulk");

  // Internships this person is allowed to manage
  let internships: { id: string; title: string }[] = [];
  if (profile.role === "admin") {
    const { data } = await supabase.from("internships").select("id, title").order("title");
    internships = data ?? [];
  } else {
    const { data: links } = await supabase
      .from("mentor_internships")
      .select("internship_id")
      .eq("mentor_id", user.id);
    const ids = (links ?? []).map((l) => l.internship_id);
    if (ids.length) {
      const { data } = await supabase.from("internships").select("id, title").in("id", ids).order("title");
      internships = data ?? [];
    }
  }

  const header = (
    <PageHeader
      title="Bulk unlock"
      subtitle="Unlock one task for many students at once. Only approved students with verified payment are unlocked."
    />
  );

  if (internships.length === 0) {
    return (
      <div className="space-y-6">
        {header}
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center text-gray-500">
          No internship has been assigned to you yet. Please ask the admin to give you access.
        </div>
      </div>
    );
  }

  const current = internships.find((i) => i.id === sp.internship) ?? internships[0];
  const batchSel = sp.batch === "none" || (sp.batch && UUID.test(sp.batch)) ? sp.batch : "all";
  const days = Math.min(30, Math.max(1, Number(sp.days) || 1));

  const [{ data: batches }, { data: tasks }] = await Promise.all([
    supabase.from("batches").select("id, name, is_active").order("created_at", { ascending: false }),
    supabase.from("tasks").select("id, day_number, title").eq("internship_id", current.id).order("day_number"),
  ]);
  const taskList = tasks ?? [];
  const task = taskList.find((t) => t.day_number === Number(sp.day)) ?? taskList[0];

  let q = supabase
    .from("applications")
    .select("id, payment_status")
    .eq("internship_id", current.id)
    .eq("status", "approved");
  if (batchSel === "none") q = q.is("batch_id", null);
  else if (batchSel !== "all") q = q.eq("batch_id", batchSel!);
  const { data: apps } = await q;

  const all = apps ?? [];
  const verifiedIds = all.filter((a) => a.payment_status === "verified").map((a) => a.id);
  const unpaid = all.length - verifiedIds.length;

  const already = new Set<string>();
  if (task) {
    for (let i = 0; i < verifiedIds.length; i += 50) {
      const part = verifiedIds.slice(i, i + 50);
      const { data } = await supabase
        .from("task_unlocks")
        .select("application_id")
        .eq("task_id", task.id)
        .in("application_id", part);
      (data ?? []).forEach((r) => already.add(r.application_id));
    }
  }
  const willUnlock = verifiedIds.length - already.size;

  return (
    <div className="space-y-6">
      {header}

      {sp.error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{sp.error}</p>}
      {sp.done && (
        <p className="rounded-xl bg-[#e6f6d3] px-4 py-3 text-sm text-[#2f6b0f]">
          Done. Unlocked for <b>{sp.unlocked ?? 0}</b> student{sp.unlocked === "1" ? "" : "s"}. Already unlocked:{" "}
          {sp.already ?? 0}. Skipped (payment not verified): {sp.unpaid ?? 0}.
        </p>
      )}

      {/* Step 1: choose */}
      <form action="/manage/bulk" className="rounded-2xl border border-gray-200 bg-white p-5">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className={lab}>Internship</label>
            <select name="internship" defaultValue={current.id} className={input}>
              {internships.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={lab}>Batch</label>
            <select name="batch" defaultValue={batchSel} className={input}>
              <option value="all">All batches</option>
              <option value="none">No batch</option>
              {(batches ?? []).map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                  {b.is_active ? "" : " (archived)"}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={lab}>Task</label>
            <select name="day" defaultValue={task?.day_number} className={input}>
              {taskList.map((t) => (
                <option key={t.id} value={t.day_number}>
                  Task {t.day_number}: {t.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={lab}>Days to complete</label>
            <input name="days" type="number" min={1} max={30} defaultValue={days} className={input} />
          </div>
        </div>
        <button className="mt-4 rounded-xl bg-[#111] px-5 py-2.5 text-sm font-semibold text-white">
          Show students
        </button>
      </form>

      {/* Step 2: preview and confirm */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Approved students" value={all.length} />
        <StatCard label="Payment verified" value={verifiedIds.length} />
        <StatCard label="Already unlocked" value={already.size} />
        <StatCard label="Will be unlocked now" value={willUnlock} />
      </div>

      {unpaid > 0 && (
        <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {unpaid} approved student{unpaid === 1 ? "" : "s"} will be skipped because the payment is not verified yet.
        </p>
      )}

      {task && willUnlock > 0 ? (
        <form action={bulkUnlock} className="rounded-2xl border border-gray-200 bg-white p-5">
          <input type="hidden" name="internship" value={current.id} />
          <input type="hidden" name="batch" value={batchSel} />
          <input type="hidden" name="day" value={task.day_number} />
          <input type="hidden" name="days" value={days} />
          <p className="text-sm text-gray-700">
            Unlock <b>Task {task.day_number}</b> for <b>{willUnlock}</b> student{willUnlock === 1 ? "" : "s"} in{" "}
            <b>{current.title}</b>. Each student gets <b>{days} day{days === 1 ? "" : "s"}</b> from now to complete it.
          </p>
          <button className="mt-4 rounded-full bg-[#7ed03b] px-7 py-3 text-sm font-bold transition hover:brightness-95">
            Unlock for {willUnlock} student{willUnlock === 1 ? "" : "s"}
          </button>
        </form>
      ) : (
        <p className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-8 text-center text-sm text-gray-500">
          Nothing to unlock for this selection.
        </p>
      )}
    </div>
  );
}