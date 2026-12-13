"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function dismissAnnouncement(formData: FormData) {
  const id = String(formData.get("announcement_id") ?? "");
  if (!id) return;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from("announcement_dismissals")
    .upsert({ user_id: user.id, announcement_id: id }, { onConflict: "user_id,announcement_id" });

  revalidatePath("/", "layout");
}