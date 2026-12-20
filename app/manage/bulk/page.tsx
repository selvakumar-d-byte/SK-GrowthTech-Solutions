import { requireStaffPage } from "@/lib/staff";
import { Alert, EmptyState, PageHeader, StatCard, paymentLabel } from "@/components/ui";
import BulkUnlockTable, { type BulkRow } from "@/components/BulkUnlockTable";
import { btn, ui } from "@/lib/admin-ui";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function chunk<T>(arr: T[], size: number) {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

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
        <div className={ui.card}>
          <EmptyState
            title="No internship assigned"
            description="Please ask the admin to give you access to an internship."
          />
        </div>
      </div>
    );
  }

  const current = internships.find((i) => i.id === sp.internship) ?? internships[0];
  const batchSel: string = sp.batch === "none" || (sp.batch && UUID.test(sp.batch)) ? (sp.batch as string) : "all";
  const days = Math.min(30, Math.max(1, Number(sp.days) || 1));

  const [{ data: batches }, { data: tasks }] = await Promise.all([
    supabase.from("batches").select("id, name, is_active").order("created_at", { ascending: false }),
    supabase.from("tasks").select("id, day_number, title").eq("internship_id", current.id).order("day_number"),
  ]);
  const taskList = tasks ?? [];
  const task = taskList.find((t) => t.day_number === Number(sp.day)) ?? taskList[0];
  const batchName = new Map((batches ?? []).map((b) => [b.id, b.name]));

  // Every approved application for this selection (Supabase returns 1000 rows at most per request)
  const all: any[] = [];
  for (let from = 0; from < 5000; from += 1000) {
    let q = supabase
      .from("applications")
      .select("id, student_id, payment_status, batch_id")
      .eq("internship_id", current.id)
      .eq("status", "approved");
    if (batchSel === "none") q = q.is("batch_id", null);
    else if (batchSel !== "all") q = q.eq("batch_id", batchSel);
    const { data } = await q.order("id").range(from, from + 999);
    all.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }

  // Student names (mentors read them through the staff_students view)
  const nameById = new Map<string, string>();
  const studentIds = [...new Set(all.map((a) => a.student_id))];
  for (const part of chunk(studentIds, 100)) {
    const { data } = await supabase.from("staff_students").select("id, full_name").in("id", part);
    (data ?? []).forEach((s: any) => nameById.set(s.id, s.full_name));
  }

  const verifiedIds = all.filter((a) => a.payment_status === "verified").map((a) => a.id);
  const already = new Set<string>();
  if (task) {
    for (const part of chunk(verifiedIds, 50)) {
      const { data } = await supabase
        .from("task_unlocks")
        .select("application_id")
        .eq("task_id", task.id)
        .in("application_id", part);
      (data ?? []).forEach((r) => already.add(r.application_id));
    }
  }

  const rank = { eligible: 0, already: 1, unpaid: 2 } as const;
  const rows: BulkRow[] = all
    .map((a) => {
      const paid = a.payment_status === "verified";
      const state: BulkRow["state"] = !paid ? "unpaid" : already.has(a.id) ? "already" : "eligible";
      return {
        id: a.id as string,
        name: nameById.get(a.student_id) ?? "Student",
        batch: a.batch_id ? (batchName.get(a.batch_id) ?? "-") : "No batch",
        payment: paymentLabel[a.payment_status] ?? a.payment_status,
        state,
      };
    })
    .sort((x, y) => rank[x.state] - rank[y.state] || x.name.localeCompare(y.name));

  const unpaid = rows.filter((r) => r.state === "unpaid").length;
  const willUnlock = rows.filter((r) => r.state === "eligible").length;
  const alreadyCount = rows.filter((r) => r.state === "already").length;

  const tableKey = [current.id, batchSel, task?.day_number, days, willUnlock, sp.t ?? ""].join("-");

  return (
    <div className="space-y-6">
      {header}

      {sp.error && <Alert tone="error">{sp.error}</Alert>}
      {sp.done && (
        <Alert tone="success">
          Done. Task unlocked for <b>{sp.unlocked ?? 0}</b> student{sp.unlocked === "1" ? "" : "s"}. Already unlocked:{" "}
          {sp.already ?? 0}. Skipped (payment not verified): {sp.unpaid ?? 0}.
        </Alert>
      )}

      {/* Step 1: choose */}
      <form action="/manage/bulk" className={`${ui.card} p-5`}>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div>
            <label className={ui.label}>Internship</label>
            <select name="internship" defaultValue={current.id} className={ui.select}>
              {internships.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={ui.label}>Batch</label>
            <select name="batch" defaultValue={batchSel} className={ui.select}>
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
            <label className={ui.label}>Task</label>
            <select name="day" defaultValue={task?.day_number} className={ui.select}>
              {taskList.map((t) => (
                <option key={t.id} value={t.day_number}>
                  Task {t.day_number}: {t.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={ui.label}>Days to complete</label>
            <input name="days" type="number" min={1} max={30} defaultValue={days} className={ui.input} />
          </div>
        </div>
        <div className="mt-4">
          <button className={btn("primary", "h-10 px-5")}>Show students</button>
        </div>
      </form>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Approved students" value={rows.length} />
        <StatCard label="Payment verified" value={rows.length - unpaid} />
        <StatCard label="Already unlocked" value={alreadyCount} />
        <StatCard
          label="Ready to unlock now"
          value={willUnlock}
          tone={willUnlock ? "green" : "default"}
          hint={willUnlock ? undefined : "Nothing to unlock"}
        />
      </div>

      {unpaid > 0 && (
        <Alert tone="warning">
          {unpaid} approved student{unpaid === 1 ? "" : "s"} will be skipped because the payment is not verified yet.
        </Alert>
      )}

      {rows.length === 0 ? (
        <div className={ui.card}>
          <EmptyState
            title="No approved students"
            description="There are no approved students for this internship and batch selection."
          />
        </div>
      ) : (
        task && (
          <BulkUnlockTable
            key={tableKey}
            rows={rows}
            internshipId={current.id}
            internshipTitle={current.title}
            batch={batchSel}
            day={task.day_number}
            days={days}
            taskLabel={`Task ${task.day_number}`}
          />
        )
      )}
    </div>
  );
}