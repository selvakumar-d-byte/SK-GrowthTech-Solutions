import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  createMentor,
  assignInternship,
  removeInternship,
  setDetailsAccess,
} from "@/app/admin/mentor-actions";
import { Avatar, PageHeader } from "@/components/ui";

const input =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#6db52e]";

export default async function MentorsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; ok?: string }>;
}) {
  const { error, ok } = await searchParams;
  const supabase = await createClient();

  const { data: mentors } = await supabase
    .from("profiles")
    .select("id, full_name")
    .eq("role", "mentor")
    .order("full_name");

  const { data: internships } = await supabase.from("internships").select("id, title").order("title");
  const { data: links } = await supabase
    .from("mentor_internships")
    .select("mentor_id, internship_id, can_view_details");

  const admin = createAdminClient();
  const { data: list } = await admin.auth.admin.listUsers({ perPage: 200 });
  const emailById = new Map((list?.users ?? []).map((u) => [u.id, u.email]));
  const titleById = new Map((internships ?? []).map((i) => [i.id, i.title]));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mentors"
        subtitle="Create mentor accounts, assign internships and control what each mentor can see."
      />

      <div className="grid items-start gap-6 lg:grid-cols-[340px_1fr]">
        <section className="rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-bold">New mentor</h2>
          <p className="mt-1 text-sm text-gray-600">
            The mentor logs in with this email and password. Share the password securely.
          </p>

          {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          {ok && <p className="mt-4 rounded-xl bg-[#e6f6d3] px-4 py-3 text-sm text-[#2f6b0f]">{ok}</p>}

          <form action={createMentor} className="mt-4 space-y-3">
            <input name="full_name" required placeholder="Full name" className={input} />
            <input name="email" type="email" required placeholder="Email address" className={input} />
            <input
              name="password"
              type="text"
              required
              minLength={8}
              placeholder="Temporary password (min 8 characters)"
              className={input}
            />
            <button className="w-full rounded-xl bg-[#7ed03b] py-3 text-sm font-bold transition hover:brightness-95">
              Create mentor
            </button>
          </form>
        </section>

        <section>
          <div className="mb-3 text-sm text-gray-500">
            <b className="font-semibold">Contact details</b>: when hidden, the mentor sees only the student&apos;s name and
            tasks. When visible, they also see phone, college, course and year.
          </div>

          {!mentors?.length ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center text-gray-500">
              No mentors yet. Create the first one.
            </div>
          ) : (
            <div className="space-y-4">
              {mentors.map((m) => {
                const assigned = (links ?? []).filter((l) => l.mentor_id === m.id);
                const assignedIds = new Set(assigned.map((l) => l.internship_id));
                const available = (internships ?? []).filter((i) => !assignedIds.has(i.id));

                return (
                  <div key={m.id} className="rounded-2xl border border-gray-200 bg-white p-5">
                    <div className="flex items-center gap-3">
                      <Avatar name={m.full_name} />
                      <div className="min-w-0">
                        <div className="font-bold">{m.full_name}</div>
                        <div className="truncate text-sm text-gray-500">{emailById.get(m.id)}</div>
                      </div>
                    </div>

                    <div className="mt-4 text-xs font-semibold uppercase tracking-widest text-gray-400">
                      Internship access
                    </div>

                    <div className="mt-2 space-y-2">
                      {assigned.length === 0 && <p className="text-sm text-gray-500">No access yet.</p>}
                      {assigned.map((l) => (
                        <div
                          key={l.internship_id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-200 px-4 py-3"
                        >
                          <div className="text-sm font-semibold">{titleById.get(l.internship_id)}</div>
                          <div className="flex flex-wrap items-center gap-2">
                            <form action={setDetailsAccess}>
                              <input type="hidden" name="mentor_id" value={m.id} />
                              <input type="hidden" name="internship_id" value={l.internship_id} />
                              <input type="hidden" name="allow" value={String(!l.can_view_details)} />
                              <button
                                title="Click to change"
                                className={`rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset transition ${
                                  l.can_view_details
                                    ? "bg-[#e6f6d3] text-[#2f6b0f] ring-[#c5e8a0]"
                                    : "bg-gray-100 text-gray-600 ring-gray-200"
                                }`}
                              >
                                Contact details: {l.can_view_details ? "Visible" : "Hidden"}
                              </button>
                            </form>
                            <form action={removeInternship}>
                              <input type="hidden" name="mentor_id" value={m.id} />
                              <input type="hidden" name="internship_id" value={l.internship_id} />
                              <button className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50">
                                Remove
                              </button>
                            </form>
                          </div>
                        </div>
                      ))}
                    </div>

                    {available.length > 0 && (
                      <form action={assignInternship} className="mt-4 flex flex-col gap-2 sm:flex-row">
                        <input type="hidden" name="mentor_id" value={m.id} />
                        <select name="internship_id" required defaultValue="" className={input}>
                          <option value="" disabled>
                            Select an internship
                          </option>
                          {available.map((i) => (
                            <option key={i.id} value={i.id}>
                              {i.title}
                            </option>
                          ))}
                        </select>
                        <button className="rounded-xl bg-[#111] px-5 py-3 text-sm font-semibold text-white sm:whitespace-nowrap">
                          Give access
                        </button>
                      </form>
                    )}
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