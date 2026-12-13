"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function submitTask(formData: FormData) {
  const applicationId = String(formData.get("application_id"));
  const taskId = String(formData.get("task_id"));
  const day = String(formData.get("day"));
  const url = String(formData.get("content_url") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();

  const here = `/program/${applicationId}?task=${day}`;
  const back = (msg: string): never => redirect(`${here}&error=${encodeURIComponent(msg)}`);

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  if (!/^https?:\/\/.+/i.test(url)) back("Please enter a valid link that starts with http:// or https://");

  const { error } = await supabase.from("submissions").insert({
    application_id: applicationId,
    task_id: taskId,
    content_url: url,
    notes: notes || null,
  });
  if (error) back("Could not submit. The deadline may have passed, or this task is already under review.");

  revalidatePath(`/program/${applicationId}`);
  redirect(here);
}