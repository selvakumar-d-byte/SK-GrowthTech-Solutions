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

export async function setApplicationStatus(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("application_id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !["pending", "approved", "rejected"].includes(status)) return;

  const update: Record<string, string | null> = { status };
  // The batch dropdown is sent only with the Approve form
  if (status === "approved" && formData.has("batch_id")) {
    update.batch_id = String(formData.get("batch_id") ?? "") || null;
  }

  await supabase.from("applications").update(update).eq("id", id);
  revalidatePath("/", "layout");
}

export async function setPaymentStatus(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("application_id") ?? "");
  const payment_status = String(formData.get("payment_status") ?? "");
  if (!id || !["unpaid", "submitted", "verified"].includes(payment_status)) return;
  await supabase.from("applications").update({ payment_status }).eq("id", id);
  revalidatePath("/", "layout");
}