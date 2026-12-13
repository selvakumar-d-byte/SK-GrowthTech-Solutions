import { createClient } from "@/lib/supabase/server";
import { dismissAnnouncement } from "@/app/announcements/actions";

const fmt = (d: string) =>
  new Date(d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

export default async function Announcements() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ data: list }, { data: gone }] = await Promise.all([
    supabase
      .from("announcements")
      .select("id, title, body, created_at, expires_at")
      .order("created_at", { ascending: false })
      .limit(10),
    supabase.from("announcement_dismissals").select("announcement_id").eq("user_id", user.id),
  ]);

  const dismissed = new Set((gone ?? []).map((g) => g.announcement_id));
  const now = Date.now();
  const visible = (list ?? [])
    .filter((a) => !dismissed.has(a.id))
    .filter((a) => !a.expires_at || new Date(a.expires_at).getTime() > now)
    .slice(0, 3);

  if (visible.length === 0) return null;

  return (
    <div className="mb-6 space-y-3">
      {visible.map((a) => (
        <div key={a.id} className="rounded-2xl border border-[#c5e8a0] border-l-4 border-l-[#7ed03b] bg-[#f4fbea] p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="text-xs font-semibold uppercase tracking-widest text-[#2f6b0f]">
                Announcement · {fmt(a.created_at)}
              </div>
              <h3 className="mt-1 font-bold">{a.title}</h3>
              <p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed text-gray-700">{a.body}</p>
            </div>
            <form action={dismissAnnouncement}>
              <input type="hidden" name="announcement_id" value={a.id} />
              <button
                aria-label="Dismiss announcement"
                title="Dismiss"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-lg text-gray-500 transition hover:bg-white"
              >
                ✕
              </button>
            </form>
          </div>
        </div>
      ))}
    </div>
  );
}