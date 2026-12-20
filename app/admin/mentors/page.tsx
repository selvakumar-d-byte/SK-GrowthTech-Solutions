import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { listAllUsers } from "@/lib/auth-users";
import {
  createMentor,
  assignInternship,
  removeInternship,
  setDetailsAccess,
} from "@/app/admin/mentor-actions";
import SubmitButton from "@/components/SubmitButton";
import { Alert, Avatar, EmptyState, PageHeader, Pill, StatCard } from "@/components/ui";
import { btn, ui } from "@/lib/admin-ui";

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

  const users = await listAllUsers(createAdminClient());
  const emailById = new Map(users.map((u) => [u.id, u.email]));
  const titleById = new Map((internships ?? []).map((i) => [i.id, i.title]));

  const list = mentors ?? [];
  const withAccess = list.filter((m) => (links ?? []).some((l) => l.mentor_id === m.id)).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mentors"
        subtitle="Create mentor accounts, assign internships and control what each mentor can see."
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatCard label="Mentors" value={list.length} />
        <StatCard label="With internship access" value={withAccess} />
        <StatCard
          label="Without access"
          value={list.length - withAccess}
          hint={list.length - withAccess ? "Assign an internship" : undefined}
        />
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
        <section className={`${ui.card} p-5 sm:p-6`}>
          <h2 className="text-lg font-bold">New mentor</h2>
          <p className="mt-1 text-sm text-[#737373]">
            The mentor logs in with this email and password. Share the password securely.
          </p>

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

          <form action={createMentor} className="mt-4 space-y-3">
            <input name="full_name" required placeholder="Full name" className={ui.input} />
            <input name="email" type="email" required placeholder="Email address" className={ui.input} />
            <input
              name="password"
              type="text"
              required
              minLength={8}
              placeholder="Temporary password (min 8 characters)"
              className={ui.input}
            />
            <SubmitButton pendingText="Creating..." className={btn("primary", "h-10 w-full")}>
              Create mentor
            </SubmitButton>
          </form>
        </section>

        <section className="space-y-4">
          <Alert tone="info">
            <b>Contact details:</b> when hidden, the mentor sees only the student&apos;s name and tasks. When visible, they
            also see phone, college, course and year.
          </Alert>

          {list.length === 0 ? (
            <div className={ui.card}>
              <EmptyState title="No mentors yet" description="Create the first mentor account to get started." />
            </div>
          ) : (
            list.map((m) => {
              const assigned = (links ?? []).filter((l) => l.mentor_id === m.id);
              const assignedIds = new Set(assigned.map((l) => l.internship_id));
              const available = (internships ?? []).filter((i) => !assignedIds.has(i.id));

              return (
                <div key={m.id} className={`${ui.card} p-5`}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar name={m.full_name} />
                      <div className="min-w-0">
                        <div className="truncate font-bold text-[#171717]">{m.full_name}</div>
                        <div className="truncate text-sm text-[#737373]">{emailById.get(m.id)}</div>
                      </div>
                    </div>
                    <Pill tone={assigned.length ? "approved" : "pending"}>
                      {assigned.length} internship{assigned.length === 1 ? "" : "s"}
                    </Pill>
                  </div>

                  <div className="mt-5 text-[11px] font-semibold uppercase tracking-wider text-[#A3A3A3]">
                    Internship access
                  </div>
                  <div className="mt-2 space-y-2">
                    {assigned.length === 0 && <p className="text-sm text-[#737373]">No access yet.</p>}
                    {assigned.map((l) => (
                      <div
                        key={l.internship_id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5E7E4] px-4 py-3"
                      >
                        <div className="text-sm font-semibold text-[#171717]">{titleById.get(l.internship_id)}</div>
                        <div className="flex flex-wrap items-center gap-2">
                          <form action={setDetailsAccess}>
                            <input type="hidden" name="mentor_id" value={m.id} />
                            <input type="hidden" name="internship_id" value={l.internship_id} />
                            <input type="hidden" name="allow" value={String(!l.can_view_details)} />
                            <SubmitButton
                              pendingText="Saving..."
                              className={btn(l.can_view_details ? "success" : "secondary")}
                            >
                              Contact details: {l.can_view_details ? "Visible" : "Hidden"}
                            </SubmitButton>
                          </form>
                          <form action={removeInternship}>
                            <input type="hidden" name="mentor_id" value={m.id} />
                            <input type="hidden" name="internship_id" value={l.internship_id} />
                            <SubmitButton pendingText="Removing..." className={btn("danger")}>
                              Remove
                            </SubmitButton>
                          </form>
                        </div>
                      </div>
                    ))}
                  </div>

                  {available.length > 0 && (
                    <form action={assignInternship} className="mt-4 flex flex-col gap-2 sm:flex-row">
                      <input type="hidden" name="mentor_id" value={m.id} />
                      <select name="internship_id" required defaultValue="" className={ui.select}>
                        <option value="" disabled>
                          Select an internship
                        </option>
                        {available.map((i) => (
                          <option key={i.id} value={i.id}>
                            {i.title}
                          </option>
                        ))}
                      </select>
                      <SubmitButton pendingText="Saving..." className={btn("primary", "h-10 px-5")}>
                        Give access
                      </SubmitButton>
                    </form>
                  )}
                </div>
              );
            })
          )}
        </section>
      </div>
    </div>
  );
}