import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui";
import { createAnnouncement, deleteAnnouncement } from "@/app/admin/content-actions";

const input =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#6db52e]";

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

  return (
    <div className="space-y-6">
      <PageHeader
        title="Announcements"
        subtitle="Post a message that appears on student dashboards. Students can dismiss it."
      />

      <div className="grid items-start gap-6 lg:grid-cols-[380px_1fr]">
        <section className="rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-bold">New announcement</h2>

          {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          {ok && <p className="mt-4 rounded-xl bg-[#e6f6d3] px-4 py-3 text-sm text-[#2f6b0f]">{ok}</p>}

          <form action={createAnnouncement} className="mt-4 space-y-3">
            <input name="title" required maxLength={120} placeholder="Title (e.g., Live session tomorrow)" className={input} />
            <textarea
              name="body"
              required
              rows={5}
              maxLength={1000}
              placeholder="Message for students"
              className={input}
            />
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-gray-500">
                Audience
              </label>
              <select name="audience" defaultValue="all" className={input}>
                <option value="all">All students</option>
                {(internships ?? []).map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.title} (approved students)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-gray-500">
                Show for
              </label>
              <select name="days" defaultValue="7" className={input}>
                <option value="1">1 day</option>
                <option value="3">3 days</option>
                <option value="7">7 days</option>
                <option value="14">14 days</option>
                <option value="30">30 days</option>
                <option value="0">Until I delete it</option>
              </select>
            </div>
            <button className="w-full rounded-xl bg-[#7ed03b] py-3 text-sm font-bold transition hover:brightness-95">
              Publish announcement
            </button>
          </form>
        </section>

        <section>
          <div className="mb-3 text-sm font-semibold text-gray-500">
            {list?.length ?? 0} announcement{(list?.length ?? 0) === 1 ? "" : "s"}
          </div>

          {!list?.length ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center text-gray-500">
              No announcements yet.
            </div>
          ) : (
            <div className="space-y-3">
              {list.map((a) => {
                const expired = !!a.expires_at && new Date(a.expires_at).getTime() < now;
                return (
                  <div key={a.id} className="rounded-2xl border border-gray-200 bg-white p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold">{a.title}</h3>
                          {expired && (
                            <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-600">
                              Expired
                            </span>
                          )}
                        </div>
                        <div className="mt-1 text-xs text-gray-500">
                          {a.internship_id ? titleById.get(a.internship_id) : "All students"} · Posted {fmt(a.created_at)}
                          {a.expires_at ? ` · Until ${fmt(a.expires_at)}` : " · No expiry"}
                        </div>
                      </div>
                      <form action={deleteAnnouncement}>
                        <input type="hidden" name="announcement_id" value={a.id} />
                        <button className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50">
                          Delete
                        </button>
                      </form>
                    </div>
                    <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-gray-700">{a.body}</p>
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