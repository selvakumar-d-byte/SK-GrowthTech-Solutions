import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import PasswordForm from "@/components/PasswordForm";
import { createClient } from "@/lib/supabase/server";
import { updateProfile } from "@/app/profile/actions";

export const metadata = { title: "My profile", robots: { index: false, follow: false } };

const input = "w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#6db52e]";
const label = "mb-1.5 block text-sm font-semibold text-gray-700";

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
  const isStudent = (p?.role ?? "student") === "student";

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-2xl px-6 py-10">
        <h1 className="text-3xl font-extrabold">My profile</h1>
        <p className="mt-1 text-gray-600">Keep your details up to date.</p>

        {error && <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        {ok && <p className="mt-5 rounded-xl bg-[#e6f6d3] px-4 py-3 text-sm text-[#2f6b0f]">{ok}</p>}

        <section className="mt-6 rounded-2xl border border-gray-200 p-6">
          <h2 className="text-lg font-bold">Personal details</h2>
          <form action={updateProfile} className="mt-4 space-y-4">
            <div>
              <label className={label}>Email</label>
              <input value={user.email ?? ""} disabled className={`${input} bg-gray-50 text-gray-500`} readOnly />
            </div>
            <div>
              <label className={label}>Full name</label>
              <input name="full_name" required defaultValue={p?.full_name ?? ""} className={input} />
            </div>
            <div>
              <label className={label}>Phone number</label>
              <input name="phone" required defaultValue={p?.phone ?? ""} className={input} />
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
                    <option value="" disabled>Select year</option>
                    <option>1st year</option>
                    <option>2nd year</option>
                    <option>3rd year</option>
                    <option>4th year</option>
                  </select>
                </div>
              </>
            )}
            <button className="rounded-full bg-[#7ed03b] px-8 py-3 font-bold">Save changes</button>
          </form>
        </section>

        <section className="mt-6 rounded-2xl border border-gray-200 p-6">
          <h2 className="text-lg font-bold">Change password</h2>
          <div className="mt-4">
            <PasswordForm />
          </div>
        </section>
      </main>
    </>
  );
}