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
  return supabase;
}

const back = (kind: "error" | "ok", msg: string) =>
  `/admin/mentors?${kind}=${encodeURIComponent(msg)}`;

export async function createMentor(formData: FormData) {
  await requireAdmin();

  const fullName = String(formData.get("full_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!fullName || !email) redirect(back("error", "Name and email are required."));
  if (password.length < 8) redirect(back("error", "Password must be at least 8 characters."));

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName },
  });
  if (error || !data.user) redirect(back("error", error?.message ?? "Could not create the account."));

  const { error: roleError } = await admin
    .from("profiles")
    .update({ role: "mentor", full_name: fullName })
    .eq("id", data.user.id);
  if (roleError) redirect(back("error", roleError.message));

  revalidatePath("/admin", "layout");
  redirect(back("ok", `Mentor account created for ${email}.`));
}

export async function assignInternship(formData: FormData) {
  const supabase = await requireAdmin();
  const mentorId = String(formData.get("mentor_id") ?? "");
  const internshipId = String(formData.get("internship_id") ?? "");
  if (!mentorId || !internshipId) return;
  await supabase
    .from("mentor_internships")
    .insert({ mentor_id: mentorId, internship_id: internshipId });
  revalidatePath("/admin", "layout");
}

export async function removeInternship(formData: FormData) {
  const supabase = await requireAdmin();
  const mentorId = String(formData.get("mentor_id") ?? "");
  const internshipId = String(formData.get("internship_id") ?? "");
  if (!mentorId || !internshipId) return;
  await supabase
    .from("mentor_internships")
    .delete()
    .eq("mentor_id", mentorId)
    .eq("internship_id", internshipId);
  revalidatePath("/admin", "layout");
}

export async function setDetailsAccess(formData: FormData) {
  const supabase = await requireAdmin();
  const mentorId = String(formData.get("mentor_id") ?? "");
  const internshipId = String(formData.get("internship_id") ?? "");
  const allow = String(formData.get("allow")) === "true";
  if (!mentorId || !internshipId) return;
  await supabase
    .from("mentor_internships")
    .update({ can_view_details: allow })
    .eq("mentor_id", mentorId)
    .eq("internship_id", internshipId);
  revalidatePath("/admin", "layout");
}