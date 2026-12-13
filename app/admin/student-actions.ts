"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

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
}

function listUrl(q: string, kind: "ok" | "error", msg: string) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  params.set(kind, msg);
  return `/admin/students?${params.toString()}`;
}

// Only student accounts can be banned or deleted from here.
async function targetIsStudent(id: string) {
  const admin = createAdminClient();
  const { data } = await admin.from("profiles").select("role").eq("id", id).maybeSingle();
  return data?.role === "student";
}

export async function banStudent(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("student_id") ?? "");
  const q = String(formData.get("q") ?? "");
  if (!id) return;
  if (!(await targetIsStudent(id))) redirect(listUrl(q, "error", "Only student accounts can be banned here."));

  const admin = createAdminClient();
  const { error } = await admin.auth.admin.updateUserById(id, { ban_duration: "876000h" });
  if (error) redirect(listUrl(q, "error", error.message));

  revalidatePath("/admin", "layout");
}

export async function unbanStudent(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("student_id") ?? "");
  const q = String(formData.get("q") ?? "");
  if (!id) return;
  if (!(await targetIsStudent(id))) redirect(listUrl(q, "error", "Only student accounts can be changed here."));

  const admin = createAdminClient();
  const { error } = await admin.auth.admin.updateUserById(id, { ban_duration: "none" });
  if (error) redirect(listUrl(q, "error", error.message));

  revalidatePath("/admin", "layout");
}

export async function deleteStudent(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("student_id") ?? "");
  const q = String(formData.get("q") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (!id) return;
  if (confirm !== "DELETE") redirect(listUrl(q, "error", "Type DELETE to confirm."));
  if (!(await targetIsStudent(id))) redirect(listUrl(q, "error", "Only student accounts can be deleted here."));

  const admin = createAdminClient();
  const { error } = await admin.auth.admin.deleteUser(id);
  if (error) redirect(listUrl(q, "error", error.message));

  revalidatePath("/admin", "layout");
  redirect(listUrl(q, "ok", "Student account deleted."));
}