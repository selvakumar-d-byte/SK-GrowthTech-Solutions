import { redirect } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { createClient } from "@/lib/supabase/server";
import Announcements from "@/components/Announcements";

export const metadata = { title: "Dashboard", robots: { index: false, follow: false } };

export default async function Dashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/dashboard");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, college, role")
    .eq("id", user.id)
    .maybeSingle();
  if (profile?.role === "admin") redirect("/admin");
  if (profile?.role === "mentor") redirect("/mentor");

  const { data: apps } = await supabase
    .from("applications")
    .select("id, status, payment_status, applied_at, batches(name), internships(title, fee, duration_days)")
    .eq("student_id", user.id)
    .order("applied_at", { ascending: false });

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-4xl px-5 py-10">
        <Announcements />
        <h1 className="text-3xl font-extrabold">Welcome, {profile?.full_name ?? user.email}</h1>
        <p className="mt-1 text-gray-600">{profile?.college}</p>
        <p className="text-sm text-gray-500">Signed in as {user.email}</p>

        <h2 className="mt-8 text-xl font-bold">My Internships</h2>
        {!apps?.length ? (
          <p className="mt-3 text-gray-600">
            You have not applied to any internship yet.{" "}
            <Link href="/#internships" className="font-semibold text-[#3d6b12]">
              Browse internships
            </Link>
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            {apps.map((a: any) => (
              <div key={a.id} className="rounded-2xl border border-gray-200 p-5">
                <div className="font-bold">{a.internships?.title}</div>
                <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold capitalize">
                  <span className="rounded-full bg-gray-100 px-3 py-1">Application: {a.status}</span>
                  <span className="rounded-full bg-gray-100 px-3 py-1">Payment: {a.payment_status}</span>
                  <span className="rounded-full bg-gray-100 px-3 py-1 normal-case">Fee: ₹{a.internships?.fee}</span>
                  {a.batches?.name && (
                    <span className="rounded-full bg-gray-100 px-3 py-1 normal-case">Batch: {a.batches.name}</span>
                  )}
                </div>

                {a.status === "approved" && (
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    {a.payment_status === "unpaid" && (
                      <Link href={`/pay/${a.id}`} className="rounded-full bg-[#7ed03b] px-5 py-2 text-sm font-bold">
                        Pay ₹{a.internships?.fee}
                      </Link>
                    )}
                    {a.payment_status === "submitted" && (
                      <Link href={`/pay/${a.id}`} className="rounded-full border border-blue-200 bg-blue-50 px-5 py-2 text-sm font-bold text-blue-800">
                        Payment under verification
                      </Link>
                    )}
                    <Link
                      href={`/program/${a.id}`}
                      className={`rounded-full px-5 py-2 text-sm font-bold ${a.payment_status === "verified" ? "bg-[#7ed03b]" : "border border-gray-300"
                        }`}
                    >
                      Open program
                    </Link>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
}