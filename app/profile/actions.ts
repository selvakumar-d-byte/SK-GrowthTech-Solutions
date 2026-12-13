"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const go = (kind: "ok" | "error", msg: string): never =>
  redirect(`/profile?${kind}=${encodeURIComponent(msg)}`);

export async function updateProfile(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: current } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();

  const full_name = String(formData.get("full_name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();

  if (full_name.length < 2) go("error", "Please enter your full name.");
  if (!/^[+()\d\s-]{8,20}$/.test(phone)) go("error", "Please enter a valid phone number.");

  const update: Record<string, string> = { full_name, phone };

  if (current?.role === "student") {
    const college = String(formData.get("college") ?? "").trim();
    const course = String(formData.get("course") ?? "").trim();
    const year = String(formData.get("year") ?? "").trim();
    if (!college || !course || !year) go("error", "Please fill in your college, course and year.");
    Object.assign(update, { college, course, year });
  }

  const { error } = await supabase.from("profiles").update(update).eq("id", user.id);
  if (error) go("error", "Could not save your changes. Please try again.");

  revalidatePath("/", "layout");
  go("ok", "Profile updated.");
}