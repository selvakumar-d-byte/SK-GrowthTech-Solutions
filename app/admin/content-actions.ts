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
  return { supabase, user };
}

export async function updateTask(formData: FormData) {
  const { supabase } = await requireAdmin();

  const taskId = String(formData.get("task_id") ?? "");
  const slug = String(formData.get("slug") ?? "");
  const day = String(formData.get("day") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

  const base = `/admin/tasks?internship=${encodeURIComponent(slug)}`;
  const fail = (msg: string): never => redirect(`${base}&error=${encodeURIComponent(msg)}`);

  if (!taskId) fail("Task not found.");
  if (title.length < 2 || title.length > 120) fail("Title must be between 2 and 120 characters.");
  if (description.length > 8000) fail("Description is too long (maximum 8000 characters).");

  const { error } = await supabase
    .from("tasks")
    .update({ title, description: description || null })
    .eq("id", taskId);
  if (error) fail("Could not save the task. Please try again.");

  revalidatePath("/", "layout");
  redirect(`${base}&saved=${encodeURIComponent(day)}`);
}

export async function createAnnouncement(formData: FormData) {
  const { supabase, user } = await requireAdmin();

  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const audience = String(formData.get("audience") ?? "all");
  const days = Number(formData.get("days") ?? 0);

  const fail = (msg: string): never =>
    redirect(`/admin/announcements?error=${encodeURIComponent(msg)}`);

  if (title.length < 3 || title.length > 120) fail("Title must be between 3 and 120 characters.");
  if (body.length < 3 || body.length > 1000) fail("Message must be between 3 and 1000 characters.");

  const expires_at =
    Number.isFinite(days) && days > 0 ? new Date(Date.now() + days * 86400000).toISOString() : null;

  const { error } = await supabase.from("announcements").insert({
    title,
    body,
    internship_id: audience === "all" ? null : audience,
    expires_at,
    created_by: user.id,
  });
  if (error) fail("Could not publish the announcement. Please try again.");

  revalidatePath("/", "layout");
  redirect(`/admin/announcements?ok=${encodeURIComponent("Announcement published.")}`);
}

export async function deleteAnnouncement(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("announcement_id") ?? "");
  if (!id) return;
  await supabase.from("announcements").delete().eq("id", id);
  revalidatePath("/", "layout");
};