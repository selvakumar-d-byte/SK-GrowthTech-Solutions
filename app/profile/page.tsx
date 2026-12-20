import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import StaffShell from "@/components/StaffShell";
import PasswordForm from "@/components/PasswordForm";
import SubmitButton from "@/components/SubmitButton";
import { Alert, PageHeader } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";
import { updateProfile } from "@/app/profile/actions";
import { btn, ui } from "@/lib/admin-ui";

export const metadata = { title: "My profile", robots: { index: false, follow: false } };

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { ok, error } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/profile");

  const { data: p } = await supabase
    .from("profiles")
    .select("full_name, phone, college, course, year, role")
    .eq("id", user.id)
    .maybeSingle();

  const role = p?.role ?? "student";
  const isStudent = role === "student";
  const staff = role === "admin" || role === "mentor";

  const input = staff ? ui.input : "w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#6db52e]";
  const label = staff ? ui.label : "mb-1.5 block text-sm font-semibold text-gray-700";
  const card = staff ? `${ui.card} p-5 sm:p-6` : "rounded-2xl border border-gray-200 p-6";
  const disabledInput = `${input} ${staff ? "" : "bg-gray-50 text-gray-500"}`;

  const content = (
    <div className={staff ? "mx-auto max-w-3xl space-y-6" : ""}>
      {staff ? (
        <PageHeader title="My profile" subtitle="Keep your details up to date and manage your password." />
      ) : (
        <>
          <h1 className="text-3xl font-extrabold">My profile</h1>
          <p className="mt-1 text-gray-600">Keep your details up to date.</p>
        </>
      )}

      {error && (
        <div className={staff ? "" : "mt-5"}>
          <Alert tone="error">{error}</Alert>
        </div>
      )}
      {ok && (
        <div className={staff ? "" : "mt-5"}>
          <Alert tone="success">{ok}</Alert>
        </div>
      )}

      <section className={`${card} ${staff ? "" : "mt-6"}`}>
        <h2 className="text-lg font-bold">Personal details</h2>
        <form action={updateProfile} className="mt-4 space-y-4">
          <div>
            <label className={label}>Email</label>
            <input value={user.email ?? ""} disabled readOnly className={disabledInput} />
          </div>
          <div className={staff ? "grid gap-4 sm:grid-cols-2" : "space-y-4"}>
            <div>
              <label className={label}>Full name</label>
              <input name="full_name" required defaultValue={p?.full_name ?? ""} className={input} />
            </div>
            <div>
              <label className={label}>Phone number</label>
              <input name="phone" required defaultValue={p?.phone ?? ""} className={input} />
            </div>
          </div>

          {isStudent && (
            <>
              <div>
                <label className={label}>College</label>
                <input name="college" required defaultValue={p?.college ?? ""} className={input} />
              </div>
              <div>
                <label className={label}>Course</label>
                <input name="course" required defaultValue={p?.course ?? ""} className={input} />
              </div>
              <div>
                <label className={label}>Year of study</label>
                <select name="year" required defaultValue={p?.year ?? ""} className={input}>
                  <option value="" disabled>
                    Select year
                  </option>
                  <option>1st year</option>
                  <option>2nd year</option>
                  <option>3rd year</option>
                  <option>4th year</option>
                </select>
              </div>
            </>
          )}

          <SubmitButton
            pendingText="Saving..."
            className={staff ? btn("primary", "h-10 px-6") : "rounded-full bg-[#7ed03b] px-8 py-3 font-bold"}
          >
            Save changes
          </SubmitButton>
        </form>
      </section>

      <section className={`${card} ${staff ? "" : "mt-6"}`}>
        <h2 className="text-lg font-bold">Change password</h2>
        <div className="mt-4">
          <PasswordForm variant={staff ? "staff" : "public"} />
        </div>
      </section>
    </div>
  );

  if (staff) {
    return (
      <StaffShell role={role as "admin" | "mentor"} name={p?.full_name ?? "Staff"}>
        {content}
      </StaffShell>
    );
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-2xl px-6 py-10">{content}</main>
    </>
  );
}