"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function applyToInternship(formData: FormData) {
  const internshipId = String(formData.get("internship_id"));
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  // Duplicate apply panna unique rule error varum, adhai ignore panni dashboard-ku poga
  await supabase
    .from("applications")
    .insert({ student_id: user.id, internship_id: internshipId });
  redirect("/dashboard");
}