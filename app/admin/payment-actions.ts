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

export async function verifyPayment(formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = String(formData.get("payment_id") ?? "");
  if (!id) return;

  const { data } = await supabase
    .from("payments")
    .update({
      status: "verified",
      reject_reason: null,
      reviewed_at: new Date().toISOString(),
      reviewed_by: user.id,
    })
    .eq("id", id)
    .eq("status", "submitted")
    .select("application_id")
    .maybeSingle();
  if (!data) return;

  await supabase.from("applications").update({ payment_status: "verified" }).eq("id", data.application_id);
  revalidatePath("/", "layout");
}

export async function rejectPayment(formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = String(formData.get("payment_id") ?? "");
  const reason = String(formData.get("reason") ?? "").trim();
  if (!id || reason.length < 3 || reason.length > 200) return;

  const { data } = await supabase
    .from("payments")
    .update({
      status: "rejected",
      reject_reason: reason,
      reviewed_at: new Date().toISOString(),
      reviewed_by: user.id,
    })
    .eq("id", id)
    .eq("status", "submitted")
    .select("application_id")
    .maybeSingle();
  if (!data) return;

  // Student can submit a corrected proof
  await supabase.from("applications").update({ payment_status: "unpaid" }).eq("id", data.application_id);
  revalidatePath("/", "layout");
}