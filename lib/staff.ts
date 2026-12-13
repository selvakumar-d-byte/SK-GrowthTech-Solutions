import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type StaffRole = "admin" | "mentor";

export async function requireStaffPage(roles: StaffRole[], next: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=${next}`);

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", user.id)
    .maybeSingle();
  if (!profile || !roles.includes(profile.role as StaffRole)) redirect("/dashboard");

  return {
    supabase,
    user,
    profile: profile as { role: StaffRole; full_name: string | null },
  };
}