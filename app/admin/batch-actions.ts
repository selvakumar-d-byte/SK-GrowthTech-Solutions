"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  if (profile?.role !== "admin") redirect("/dashboard");
  return supabase;
}

const back = (kind: "ok" | "error", msg: string): never =>
  redirect(`/admin/batches?${kind}=${encodeURIComponent(msg)}`);

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export async function createBatch(formData: FormData) {
  const supabase = await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  const start = String(formData.get("start_date") ?? "");
  const end = String(formData.get("end_date") ?? "");

  if (name.length < 2 || name.length > 60) back("error", "Batch name must be between 2 and 60 characters.");
  if (!DATE.test(start)) back("error", "Please choose a start date.");
  if (end && !DATE.test(end)) back("error", "Please choose a valid end date.");
  if (end && end < start) back("error", "The end date must be on or after the start date.");

  const { error } = await supabase
    .from("batches")
    .insert({ name, start_date: start, end_date: end || null });
  if (error) back("error", "Could not create the batch. Please try again.");

  revalidatePath("/", "layout");
  back("ok", `Batch "${name}" created.`);
}

export async function setBatchActive(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("batch_id") ?? "");
  const active = String(formData.get("active")) === "true";
  if (!id) return;
  await supabase.from("batches").update({ is_active: active }).eq("id", id);
  revalidatePath("/", "layout");
}

export async function deleteBatch(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("batch_id") ?? "");
  if (!id) return;

  const { count } = await supabase
    .from("applications")
    .select("id", { count: "exact", head: true })
    .eq("batch_id", id);
  if ((count ?? 0) > 0) back("error", "This batch has students. Archive it instead of deleting it.");

  await supabase.from("batches").delete().eq("id", id);
  revalidatePath("/", "layout");
  back("ok", "Batch deleted.");
}

export async function changeApplicationBatch(formData: FormData) {
  const supabase = await requireAdmin();
  const applicationId = String(formData.get("application_id") ?? "");
  const batchId = String(formData.get("batch_id") ?? "");
  if (!applicationId) return;
  await supabase
    .from("applications")
    .update({ batch_id: batchId || null })
    .eq("id", applicationId);
  revalidatePath("/", "layout");
}