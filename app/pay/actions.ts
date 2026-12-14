"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function submitPayment(formData: FormData) {
  const id = String(formData.get("application_id") ?? "");
  const utr = String(formData.get("utr") ?? "").replace(/\s/g, "");
  const here = `/pay/${id}`;
  const go = (kind: "ok" | "error", msg: string): never =>
    redirect(`${here}?${kind}=${encodeURIComponent(msg)}`);

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  if (!/^\d{12}$/.test(utr)) go("error", "Please enter a valid 12-digit UTR / UPI reference number.");

  const { error } = await supabase.rpc("submit_payment", { p_application: id, p_utr: utr });
  if (error) {
    if (error.code === "23505") go("error", "This UTR has already been used. Please check the number.");
    go("error", error.message.length < 160 ? error.message : "Could not submit your payment proof. Please try again.");
  }

  revalidatePath("/", "layout");
  go("ok", "Payment proof received. We will verify it shortly.");
}