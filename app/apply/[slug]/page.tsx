import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { createClient } from "@/lib/supabase/server";
import { applyToInternship } from "@/app/actions";

export default async function ApplyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=/apply/${slug}`);

  const { data: internship } = await supabase
    .from("internships")
    .select("id, title, description, fee, duration_days")
    .eq("slug", slug)
    .maybeSingle();
  if (!internship) notFound();

  const { data: existing } = await supabase
    .from("applications")
    .select("id, status, payment_status")
    .eq("student_id", user.id)
    .eq("internship_id", internship.id)
    .maybeSingle();

  const steps = [
    "Submit your application.",
    `Pay the program fee of ₹${internship.fee} by UPI and enter your UTR number.`,
    "We verify your payment and approve your application. Your tasks are then unlocked one by one.",
  ];

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-xl px-5 py-12">
        <h1 className="text-3xl font-extrabold">{internship.title}</h1>
        <p className="mt-3 text-gray-600">{internship.description}</p>

        <div className="mt-5 rounded-2xl bg-gray-50 p-5 text-sm">
          <div>
            Duration: <b>{internship.duration_days} days</b>
          </div>
          <div className="mt-1">
            Program fee: <b>₹{internship.fee}</b>
          </div>
        </div>

        <h2 className="mt-8 text-lg font-bold">How it works</h2>
        <ol className="mt-3 space-y-3">
          {steps.map((t, i) => (
            <li key={t} className="flex gap-3 text-sm text-gray-700">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#111] text-xs font-bold text-[#7ed03b]">
                {i + 1}
              </span>
              <span className="pt-0.5">{t}</span>
            </li>
          ))}
        </ol>

        {existing ? (
          <div className="mt-8 rounded-2xl border border-gray-200 p-5">
            <p className="font-semibold">You have already applied for this internship.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              {existing.status !== "rejected" && existing.payment_status !== "verified" && (
                <Link href={`/pay/${existing.id}`} className="rounded-full bg-[#7ed03b] px-6 py-3 font-bold">
                  {existing.payment_status === "submitted" ? "View payment status" : `Pay ₹${internship.fee}`}
                </Link>
              )}
              <Link href="/dashboard" className="rounded-full border border-gray-300 px-6 py-3 font-bold">
                Go to dashboard
              </Link>
            </div>
          </div>
        ) : (
          <form action={applyToInternship} className="mt-8">
            <input type="hidden" name="internship_id" value={internship.id} />
            <button className="rounded-full bg-[#7ed03b] px-7 py-3 font-bold transition hover:-translate-y-0.5 hover:shadow-lg">
              Apply and continue to payment
            </button>
            <p className="mt-3 text-xs text-gray-500">
              See our{" "}
              <Link href="/refund" className="font-semibold text-[#3d6b12] underline">
                Refund Policy
              </Link>
              .
            </p>
          </form>
        )}
      </main>
    </>
  );
}