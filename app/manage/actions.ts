"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

async function requireStaff() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  if (!profile || !["admin", "mentor"].includes(profile.role)) redirect("/dashboard");
  return { supabase, user };
}

export async function unlockTask(formData: FormData) {
  const { supabase, user } = await requireStaff();
  const applicationId = String(formData.get("application_id"));
  const taskId = String(formData.get("task_id"));
  const days = Math.min(30, Math.max(1, Number(formData.get("days")) || 1));

  const { data: app } = await supabase
    .from("applications")
    .select("status, payment_status")
    .eq("id", applicationId)
    .maybeSingle();
  if (app?.status !== "approved" || app?.payment_status !== "verified") return;

  const deadline = new Date(Date.now() + days * 86400000).toISOString();
  await supabase
    .from("task_unlocks")
    .upsert(
      { application_id: applicationId, task_id: taskId, unlocked_by: user.id, deadline },
      { onConflict: "application_id,task_id" }
    );
  revalidatePath(`/manage/${applicationId}`);
}

export async function lockTask(formData: FormData) {
  const { supabase } = await requireStaff();
  const applicationId = String(formData.get("application_id"));
  const taskId = String(formData.get("task_id"));
  await supabase
    .from("task_unlocks")
    .delete()
    .eq("application_id", applicationId)
    .eq("task_id", taskId);
  revalidatePath(`/manage/${applicationId}`);
}

export async function reviewSubmission(formData: FormData) {
  const { supabase, user } = await requireStaff();
  const submissionId = String(formData.get("submission_id"));
  const applicationId = String(formData.get("application_id"));
  const decision = String(formData.get("decision"));
  const feedback = String(formData.get("feedback") ?? "").trim();
  const score = Number(formData.get("score"));

  if (!["approved", "rejected"].includes(decision) || !feedback) return;
  if (decision === "approved" && !(Number.isFinite(score) && score >= 0 && score <= 100)) return;

  await supabase
    .from("submissions")
    .update({
      status: decision,
      feedback,
      score: decision === "approved" ? Math.round(score) : null,
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", submissionId);
  revalidatePath(`/manage/${applicationId}`);
}