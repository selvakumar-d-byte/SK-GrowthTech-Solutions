"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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

function finisher(formData: FormData) {
  const raw = String(formData.get("back") ?? "/admin/payments");
  const base = raw.startsWith("/admin/payments") ? raw : "/admin/payments";
  return (kind: "ok" | "error", msg: string): never => {
    const u = new URL(base, "http://local");
    u.searchParams.set(kind, msg);
    redirect(u.pathname + u.search);
  };
}

// Verifies the payment. A pending application is approved at the same time.
export async function verifyPayment(formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const finish = finisher(formData);

  const id = String(formData.get("payment_id") ?? "");
  const batchRaw = String(formData.get("batch_id") ?? "");
  const batchId = UUID.test(batchRaw) ? batchRaw : "";
  if (!UUID.test(id)) return finish("error", "Payment not found.");

  const { data: pay } = await supabase
    .from("payments")
    .select("id, status, application_id, applications(status, batch_id)")
    .eq("id", id)
    .maybeSingle();
  if (!pay || pay.status !== "submitted") return finish("error", "This payment is no longer waiting for verification.");

  const app: any = pay.applications;
  if (app?.status === "rejected") {
    return finish(
      "error",
      "This application was rejected. Approve the application first, or reject this payment and refund the student."
    );
  }

  const { error: payError } = await supabase
    .from("payments")
    .update({
      status: "verified",
      reject_reason: null,
      reviewed_at: new Date().toISOString(),
      reviewed_by: user.id,
    })
    .eq("id", id)
    .eq("status", "submitted");
  if (payError) return finish("error", "Could not verify the payment. Please try again.");

  const update: Record<string, string> = { payment_status: "verified" };
  const wasPending = app?.status === "pending";
  if (wasPending) update.status = "approved";
  if (batchId && (wasPending || !app?.batch_id)) update.batch_id = batchId;

  await supabase.from("applications").update(update).eq("id", pay.application_id);

  revalidatePath("/", "layout");
  return finish("ok", wasPending ? "Payment verified and application approved." : "Payment verified.");
}

// Rejects only the payment. The application status stays as it is, and the student can pay again.
export async function rejectPayment(formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const finish = finisher(formData);

  const id = String(formData.get("payment_id") ?? "");
  const reason = String(formData.get("reason") ?? "").trim();
  if (!UUID.test(id)) return finish("error", "Payment not found.");
  if (reason.length < 3 || reason.length > 200) return finish("error", "Please enter a reason (3 to 200 characters).");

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
  if (!data) return finish("error", "This payment is no longer waiting for verification.");

  await supabase.from("applications").update({ payment_status: "unpaid" }).eq("id", data.application_id);

  revalidatePath("/", "layout");
  return finish("ok", "Payment rejected. The student can pay again.");
}