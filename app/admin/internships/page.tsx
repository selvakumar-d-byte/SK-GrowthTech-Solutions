import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui";

export default async function InternshipsPage() {
  const supabase = await createClient();

  const [{ data: internships }, { data: apps }, { data: links }] = await Promise.all([
    supabase.from("internships").select("id, title, slug, description, fee, duration_days").order("title"),
    supabase.from("applications").select("internship_id, status, payment_status"),
    supabase.from("mentor_internships").select("internship_id"),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Internships"
        subtitle="Open an internship to see its students, mentors and tasks."
      />

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {(internships ?? []).map((i) => {
          const mine = (apps ?? []).filter((a) => a.internship_id === i.id);
          const mentors = (links ?? []).filter((l) => l.internship_id === i.id).length;
          const stats: [string, number][] = [
            ["Applications", mine.length],
            ["Pending", mine.filter((a) => a.status === "pending").length],
            ["Approved", mine.filter((a) => a.status === "approved").length],
            ["Paid", mine.filter((a) => a.payment_status === "verified").length],
          ];

          return (
            <Link
              key={i.id}
              href={`/admin/internships/${i.slug}`}
              className="group flex flex-col rounded-2xl border border-gray-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#111] font-extrabold text-[#7ed03b]">
                {i.title.split(" ").slice(0, 2).map((w: string) => w[0]).join("")}
              </div>
              <h2 className="mt-4 text-lg font-extrabold leading-snug">{i.title}</h2>
              <p className="mt-1 line-clamp-2 text-sm text-gray-600">{i.description}</p>

              <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                {stats.map(([label, n]) => (
                  <div key={label} className="rounded-xl bg-gray-50 py-2">
                    <div className="text-lg font-extrabold">{n}</div>
                    <div className="text-[10px] font-medium uppercase tracking-wide text-gray-500">{label}</div>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
                <span>
                  {i.duration_days} days · ₹{i.fee} · {mentors} mentor{mentors === 1 ? "" : "s"}
                </span>
                <span className="font-semibold text-[#2f6b0f] transition group-hover:translate-x-1">Open →</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}