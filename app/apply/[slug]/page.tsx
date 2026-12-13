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
    .select("id")
    .eq("student_id", user.id)
    .eq("internship_id", internship.id)
    .maybeSingle();

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-xl px-5 py-12">
        <h1 className="text-3xl font-extrabold">{internship.title}</h1>
        <p className="mt-3 text-gray-600">{internship.description}</p>
        <div className="mt-5 rounded-2xl bg-gray-50 p-5 text-sm">
          <div>Duration: <b>{internship.duration_days} days</b></div>
          <div className="mt-1">Program fee: <b>₹{internship.fee}</b></div>
          <div className="mt-3 text-gray-500">
            Your application will be reviewed by our team. Once approved, payment details and
            next steps will be available on your dashboard.
          </div>
          <div className="mt-3 text-gray-500">
            See our <Link href="/refund" className="font-semibold text-[#3d6b12] underline">Refund Policy</Link>.
          </div>
        </div>
        {existing ? (
          <Link href="/dashboard" className="mt-6 inline-block rounded-full bg-[#111] px-6 py-3 font-bold text-white">
            Already applied. Go to dashboard
          </Link>
        ) : (
          <form action={applyToInternship} className="mt-6">
            <input type="hidden" name="internship_id" value={internship.id} />
            <button className="rounded-full bg-[#7ed03b] px-6 py-3 font-bold">Submit Application</button>
          </form>
        )}
      </main>
    </>
  );
}