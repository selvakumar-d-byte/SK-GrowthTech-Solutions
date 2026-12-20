import { redirect } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { createClient } from "@/lib/supabase/server";
import Announcements from "@/components/Announcements";

export const metadata = { title: "Dashboard", robots: { index: false, follow: false } };

const STEPS = ["Applied", "Fee paid", "Approved", "Tasks", "Certificate"];

// Which steps are finished, and which one the student is on now
function stepState(status: string, payment: string) {
  const done = [true, payment === "verified", status === "approved", false, false];
  const current = done.findIndex((d) => !d);
  return { done, current };
}

function nextStepText(status: string, payment: string) {
  if (status === "rejected")
    return "This application was not approved. If you have already paid, we will refund you as per our Refund Policy.";
  if (payment === "unpaid")
    return status === "approved"
      ? "You are approved. Pay the fee to unlock your tasks."
      : "Pay the program fee to complete your application.";
  if (payment === "submitted") return "We are verifying your payment.";
  if (status === "pending") return "Payment received. Your application is under review.";
  return "Your program is open. Complete each task before its last date.";
}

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

  // Latest payment proof per application (to show a rejection reason)
  const latestPayment = new Map<string, any>();
  const appIds = (apps ?? []).map((a: any) => a.id);
  if (appIds.length) {
    const { data: pays } = await supabase
      .from("payments")
      .select("application_id, utr, status, reject_reason, submitted_at")
      .in("application_id", appIds)
      .order("submitted_at", { ascending: false });
    (pays ?? []).forEach((p) => {
      if (!latestPayment.has(p.application_id)) latestPayment.set(p.application_id, p);
    });
  }

  const name = profile?.full_name ?? user.email ?? "Student";

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-5xl px-5 py-8">
        <Announcements />

        <header className="relative overflow-hidden rounded-3xl bg-[#111] px-6 py-8 text-white sm:px-10 sm:py-10">
          <div aria-hidden className="absolute -right-16 -top-24 h-64 w-64 rounded-full border-[36px] border-[#7ed03b]/25" />
          <div className="relative flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#7ed03b] text-2xl font-extrabold text-[#111]">
              {name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h1 className="break-words text-2xl font-extrabold sm:text-3xl">Welcome, {name}</h1>
              {profile?.college && <p className="mt-1 text-sm text-gray-300">{profile.college}</p>}
              <p className="break-all text-sm text-gray-400">{user.email}</p>
            </div>
          </div>
        </header>

        <h2 className="mt-10 text-xl font-bold">My internships</h2>

        {!apps?.length ? (
          <div className="mt-4 rounded-3xl bg-[#e6f6d3] p-8 text-center">
            <p className="font-semibold">You have not applied to any internship yet.</p>
            <Link href="/#internships" className="mt-4 inline-block rounded-full bg-[#111] px-6 py-3 text-sm font-bold text-white">
              Browse internships
            </Link>
          </div>
        ) : (
          <div className="mt-4 space-y-6">
            {apps.map((a: any) => {
              const { done, current } = stepState(a.status, a.payment_status);
              const verified = a.payment_status === "verified";
              const last = latestPayment.get(a.id);
              const payRejected = a.payment_status === "unpaid" && last?.status === "rejected";

              return (
                <article key={a.id} className="overflow-hidden rounded-3xl border border-[#e5e7e4]">
                  <div className="p-6 sm:p-8">
                    <h3 className="text-xl font-extrabold">{a.internships?.title}</h3>
                    <dl className="mt-3 flex flex-wrap gap-x-8 gap-y-2 text-sm">
                      {[
                        ["Batch", a.batches?.name],
                        ["Duration", a.internships?.duration_days && `${a.internships.duration_days} days`],
                        ["Fee", `₹${a.internships?.fee}`],
                      ].map(([label, value]) =>
                        value ? (
                          <div key={label} className="flex gap-2">
                            <dt className="text-[#737373]">{label}</dt>
                            <dd className="font-semibold">{value}</dd>
                          </div>
                        ) : null
                      )}
                    </dl>

                    {a.status !== "rejected" && (
                      <ol className="mt-7 grid gap-3 sm:grid-cols-5 sm:gap-2">
                        {STEPS.map((label, i) => (
                          <li
                            key={label}
                            aria-current={i === current ? "step" : undefined}
                            className="flex items-center gap-3 sm:block"
                          >
                            <div
                              className={`h-8 w-1.5 rounded-full sm:h-1.5 sm:w-full ${
                                done[i] ? "bg-[#7ed03b]" : i === current ? "bg-[#111]" : "bg-gray-200"
                              }`}
                            />
                            <span className={`text-sm sm:mt-2 sm:block ${done[i] || i === current ? "font-bold" : "text-[#737373]"}`}>
                              {label}
                              {done[i] && <span className="ml-1 text-[#3d6b12]">✓</span>}
                            </span>
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>

                  <div className="flex flex-col gap-4 bg-[#f7f8f6] px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
                    <div>
                      <p className="text-sm font-medium">{nextStepText(a.status, a.payment_status)}</p>
                      {payRejected && (
                        <p className="mt-1.5 text-sm text-red-700">
                          Your last payment proof (UTR {last.utr}) could not be verified: {last.reject_reason}. Please pay
                          again and submit the new UTR.
                        </p>
                      )}
                    </div>

                    {a.status !== "rejected" && (
                      <div className="flex shrink-0 flex-wrap gap-3">
                        {a.payment_status === "unpaid" && (
                          <Link href={`/pay/${a.id}`} className="rounded-full bg-[#7ed03b] px-6 py-3 text-sm font-bold">
                            {payRejected ? "Pay again" : `Pay ₹${a.internships?.fee}`}
                          </Link>
                        )}
                        {a.payment_status === "submitted" && (
                          <Link href={`/pay/${a.id}`} className="rounded-full border border-blue-200 bg-blue-50 px-6 py-3 text-sm font-bold text-blue-800">
                            View payment status
                          </Link>
                        )}
                        {a.status === "approved" && (
                          <Link
                            href={`/program/${a.id}`}
                            className={`rounded-full px-6 py-3 text-sm font-bold ${verified ? "bg-[#7ed03b]" : "border border-gray-300 bg-white"}`}
                          >
                            {verified ? "Continue program" : "Open program"}
                          </Link>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
}