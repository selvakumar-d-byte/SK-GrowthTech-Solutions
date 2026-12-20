import { createClient } from "@/lib/supabase/server";
import { createAnnouncement, deleteAnnouncement } from "@/app/admin/content-actions";
import SubmitButton from "@/components/SubmitButton";
import { Alert, EmptyState, PageHeader, Pill, StatCard } from "@/components/ui";
import { btn, ui } from "@/lib/admin-ui";

const fmt = (d: string) =>
  new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

export default async function AnnouncementsPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { ok, error } = await searchParams;
  const supabase = await createClient();

  const [{ data: internships }, { data: list }] = await Promise.all([
    supabase.from("internships").select("id, title").order("title"),
    supabase
      .from("announcements")
      .select("id, title, body, internship_id, expires_at, created_at")
      .order("created_at", { ascending: false }),
  ]);

  const titleById = new Map((internships ?? []).map((i) => [i.id, i.title]));
  const now = Date.now();
  const items = list ?? [];
  const isExpired = (a: any) => !!a.expires_at && new Date(a.expires_at).getTime() < now;
  const live = items.filter((a) => !isExpired(a)).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Announcements"
        subtitle="Post a message that appears on student dashboards. Students can dismiss it."
      />

      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Total" value={items.length} />
        <StatCard label="Live now" value={live} tone={live ? "green" : "default"} />
        <StatCard label="Expired" value={items.length - live} />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
        <section className={`${ui.card} p-5 sm:p-6`}>
          <h2 className="text-lg font-bold">New announcement</h2>

          {error && (
            <div className="mt-4">
              <Alert tone="error">{error}</Alert>
            </div>
          )}
          {ok && (
            <div className="mt-4">
              <Alert tone="success">{ok}</Alert>
            </div>
          )}

          <form action={createAnnouncement} className="mt-4 space-y-3">
            <div>
              <label className={ui.label}>Title</label>
              <input
                name="title"
                required
                maxLength={120}
                placeholder="e.g., Live session tomorrow"
                className={ui.input}
              />
            </div>
            <div>
              <label className={ui.label}>Message</label>
              <textarea
                name="body"
                required
                rows={5}
                maxLength={1000}
                placeholder="Message for students"
                className={ui.textarea}
              />
            </div>
            <div>
              <label className={ui.label}>Audience</label>
              <select name="audience" defaultValue="all" className={ui.select}>
                <option value="all">All students</option>
                {(internships ?? []).map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.title} (approved students)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={ui.label}>Show for</label>
              <select name="days" defaultValue="7" className={ui.select}>
                <option value="1">1 day</option>
                <option value="3">3 days</option>
                <option value="7">7 days</option>
                <option value="14">14 days</option>
                <option value="30">30 days</option>
                <option value="0">Until I delete it</option>
              </select>
            </div>
            <SubmitButton pendingText="Publishing..." className={btn("primary", "h-10 w-full")}>
              Publish announcement
            </SubmitButton>
          </form>
        </section>

        <section>
          {items.length === 0 ? (
            <div className={ui.card}>
              <EmptyState title="No announcements yet" description="Announcements you publish will be listed here." />
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((a) => {
                const expired = isExpired(a);
                return (
                  <div key={a.id} className={`${ui.card} p-5`}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-[#171717]">{a.title}</h3>
                          <Pill tone={expired ? "neutral" : "approved"}>{expired ? "Expired" : "Live"}</Pill>
                        </div>
                        <div className="mt-1 text-xs text-[#737373]">
                          {a.internship_id ? titleById.get(a.internship_id) : "All students"} · Posted {fmt(a.created_at)}
                          {a.expires_at ? ` · Until ${fmt(a.expires_at)}` : " · No expiry"}
                        </div>
                      </div>
                      <form action={deleteAnnouncement}>
                        <input type="hidden" name="announcement_id" value={a.id} />
                        <SubmitButton pendingText="Deleting..." className={btn("danger")}>
                          Delete
                        </SubmitButton>
                      </form>
                    </div>
                    <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-[#525252]">{a.body}</p>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}