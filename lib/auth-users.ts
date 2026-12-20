import type { SupabaseClient } from "@supabase/supabase-js";

export type AuthUserLite = {
  id: string;
  email: string;
  lastSignInAt: string | null;
  bannedUntil: string | null;
};

// Reads every auth user (the API returns them page by page)
export async function listAllUsers(admin: SupabaseClient): Promise<AuthUserLite[]> {
  const out: AuthUserLite[] = [];
  for (let page = 1; page <= 20; page++) {
    const { data } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    const users = data?.users ?? [];
    users.forEach((u) =>
      out.push({
        id: u.id,
        email: u.email ?? "",
        lastSignInAt: u.last_sign_in_at ?? null,
        bannedUntil: (u as any).banned_until ?? null,
      })
    );
    if (users.length < 1000) break;
  }
  return out;
}