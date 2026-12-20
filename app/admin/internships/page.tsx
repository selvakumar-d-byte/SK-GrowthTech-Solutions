import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { fetchAllRows } from "@/lib/fetch-all";
import { EmptyState, PageHeader } from "@/components/ui";
import { ui } from "@/lib/admin-ui";

const initials = (t: string) =>
  t
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

export default async function InternshipsPage() {
  const supabase = await createClient();

  const [{ data: internships }, apps, { data: links }] = await Promise.all([
    supabase.from("internships").select("id, title, slug, description, fee, duration_days").order("title"),
    fetchAllRows<any>((from, to) =>
      supabase.from("applications").select("id, internship_id, status, payment_status").order("id").range(from, to)
    ),
    supabase.from("mentor_internships").select("internship_id"),
  ]);

  const list = internships ?? [];

  return (
    <div className="space-y-6">
      <PageHeader title="Internships" subtitle="Open an internship to see its students, mentors and tasks." />

      {list.length === 0 ? (
        <div className={ui.card}>
          <EmptyState title="No internships yet" description="Internships you create will appear here." />
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {list.map((i) => {
            const mine = apps.filter((a) => a.internship_id === i.id);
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
                className="group flex h-full flex-col rounded-2xl border border-[#E5E7E4] bg-white p-6 transition hover:-translate-y-0.5 hover:border-[#C9D6C0] hover:shadow-md"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#111] font-extrabold text-[#7ED03B]">
                    {initials(i.title)}
                  </div>
                  <h2 className="text-[17px] font-bold leading-snug text-[#171717]">{i.title}</h2>
                </div>

                <p className="mt-3 flex-1 text-sm leading-relaxed text-[#737373]">{i.description}</p>

                <div className="mt-5 grid grid-cols-4 divide-x divide-[#EEF0EC] rounded-xl border border-[#EEF0EC] bg-[#FAFAF8]">
                  {stats.map(([label, n]) => (
                    <div key={label} className="px-1 py-3 text-center">
                      <div className="text-lg font-extrabold leading-none text-[#171717]">{n}</div>
                      <div className="mt-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#737373]">
                        {label}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#EEF0EC] pt-4 text-sm">
                  <span className="text-[#737373]">
                    {i.duration_days} days · ₹{i.fee} · {mentors} mentor{mentors === 1 ? "" : "s"}
                  </span>
                  <span className="font-semibold text-[#171717] transition group-hover:translate-x-0.5">Open →</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}