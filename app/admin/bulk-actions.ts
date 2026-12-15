"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function chunk<T>(arr: T[], size: number) {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "admin") redirect("/dashboard");
  return { supabase, user };
}

export async function bulkApplications(formData: FormData) {
  const { supabase, user } = await requireAdmin();

  const op = String(formData.get("op") ?? "");
  const ids = [...new Set(formData.getAll("ids").map(String))].filter((id) => UUID.test(id)).slice(0, 1000);
  const batchRaw = String(formData.get("batch_id") ?? "");
  const batchId = UUID.test(batchRaw) ? batchRaw : "";

  const backRaw = String(formData.get("back") ?? "/admin");
  const base = backRaw.startsWith("/admin") ? backRaw : "/admin";
  const finish = (kind: "ok" | "error", msg: string): never => {
    const u = new URL(base, "http://local");
    u.searchParams.set(kind, msg);
    u.searchParams.set("t", String(Date.now())); // clears the checkboxes
    redirect(u.pathname + u.search);
  };

  if (ids.length === 0) return finish("error", "Select at least one application first.");

  let count = 0;

  if (op === "approve") {
    for (const part of chunk(ids, 50)) {
      const update: Record<string, string> = { status: "approved" };
      if (batchId) update.batch_id = batchId;
      const { data } = await supabase
        .from("applications")
        .update(update)
        .in("id", part)
        .neq("status", "approved")
        .select("id");
      count += data?.length ?? 0;
    }
    revalidatePath("/", "layout");
    return finish("ok", `Approved ${count} application${count === 1 ? "" : "s"}.`);
  }

  if (op === "paid") {
    for (const part of chunk(ids, 50)) {
      const { data } = await supabase
        .from("applications")
        .update({ payment_status: "verified" })
        .in("id", part)
        .neq("payment_status", "verified")
        .select("id");
      count += data?.length ?? 0;

      // If a student had already sent a UTR, close that proof too
      await supabase
        .from("payments")
        .update({ status: "verified", reviewed_at: new Date().toISOString(), reviewed_by: user.id })
        .in("application_id", part)
        .eq("status", "submitted");
    }
    revalidatePath("/", "layout");
    return finish("ok", `Marked ${count} payment${count === 1 ? "" : "s"} as paid.`);
  }

  return finish("error", "Unknown action.");
}