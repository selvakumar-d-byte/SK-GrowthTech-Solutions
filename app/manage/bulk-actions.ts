"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function chunk<T>(arr: T[], size: number) {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

export async function bulkUnlock(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: me } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (!me || !["admin", "mentor"].includes(me.role)) redirect("/dashboard");

  const internshipId = String(formData.get("internship") ?? "");
  const batchRaw = String(formData.get("batch") ?? "all");
  const batch = batchRaw === "all" || batchRaw === "none" || UUID.test(batchRaw) ? batchRaw : "all";
  const day = Number(formData.get("day"));
  const days = Math.min(30, Math.max(1, Number(formData.get("days")) || 1));

  const params = new URLSearchParams({
    internship: internshipId,
    batch,
    day: String(day),
    days: String(days),
  });
  const back = (extra: Record<string, string>): never => {
    Object.entries(extra).forEach(([k, v]) => params.set(k, v));
    redirect(`/manage/bulk?${params.toString()}`);
  };

  if (!UUID.test(internshipId) || !Number.isInteger(day)) {
    return back({ error: "Please choose an internship and a task." });
  }

  // Mentors can use this only for internships assigned to them
  if (me.role === "mentor") {
    const { data: access } = await supabase
      .from("mentor_internships")
      .select("internship_id")
      .eq("mentor_id", user.id)
      .eq("internship_id", internshipId)
      .maybeSingle();
    if (!access) return back({ error: "You do not have access to this internship." });
  }

  const { data: task } = await supabase
    .from("tasks")
    .select("id")
    .eq("internship_id", internshipId)
    .eq("day_number", day)
    .maybeSingle();
  if (!task) return back({ error: "Task not found." });

  let q = supabase
    .from("applications")
    .select("id, payment_status")
    .eq("internship_id", internshipId)
    .eq("status", "approved");
  if (batch === "none") q = q.is("batch_id", null);
  else if (batch !== "all") q = q.eq("batch_id", batch);
  const { data: apps } = await q;

  const all = apps ?? [];
  const verifiedIds = all.filter((a) => a.payment_status === "verified").map((a) => a.id);
  const unpaid = all.length - verifiedIds.length;

  const already = new Set<string>();
  for (const part of chunk(verifiedIds, 50)) {
    const { data } = await supabase
      .from("task_unlocks")
      .select("application_id")
      .eq("task_id", task.id)
      .in("application_id", part);
    (data ?? []).forEach((r) => already.add(r.application_id));
  }

  const fresh = verifiedIds.filter((id) => !already.has(id));
  const deadline = new Date(Date.now() + days * 86400000).toISOString();

  let unlocked = 0;
  for (const part of chunk(fresh, 100)) {
    const { error } = await supabase.from("task_unlocks").insert(
      part.map((id) => ({
        application_id: id,
        task_id: task.id,
        unlocked_by: user.id,
        deadline,
      }))
    );
    if (error) {
      return back({
        error: `Unlocked ${unlocked} students, then an error stopped the rest. Please run it again.`,
      });
    }
    unlocked += part.length;
  }

  revalidatePath("/", "layout");
  return back({
    done: "1",
    unlocked: String(unlocked),
    already: String(already.size),
    unpaid: String(unpaid),
  });
}