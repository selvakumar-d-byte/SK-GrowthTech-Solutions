"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function applyToInternship(formData: FormData) {
  const internshipId = String(formData.get("internship_id") ?? "");
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: created } = await supabase
    .from("applications")
    .insert({ student_id: user.id, internship_id: internshipId })
    .select("id")
    .maybeSingle();

  let id = created?.id as string | undefined;
  if (!id) {
    // Already applied before: continue with the existing application
    const { data: existing } = await supabase
      .from("applications")
      .select("id")
      .eq("student_id", user.id)
      .eq("internship_id", internshipId)
      .maybeSingle();
    id = existing?.id;
  }

  redirect(id ? `/pay/${id}` : "/dashboard");
}