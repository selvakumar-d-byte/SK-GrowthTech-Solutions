import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { toCsv } from "@/lib/csv";

export const dynamic = "force-dynamic";

const stamp = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
const ist = (d?: string | null) => (d ? new Date(d).toLocaleString("sv-SE", { timeZone: "Asia/Kolkata" }) : "");

function csvResponse(name: string, headers: string[], rows: unknown[][]) {
  return new NextResponse(toCsv(headers, rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}-${stamp()}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}

async function fetchAll(build: (from: number, to: number) => PromiseLike<{ data: any[] | null }>) {
  const out: any[] = [];
  for (let i = 0; i < 50; i++) {
    const { data } = await build(i * 1000, i * 1000 + 999);
    out.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }
  return out;
}

async function emailMap() {
  const admin = createAdminClient();
  const map = new Map<string, string>();
  for (let page = 1; page <= 20; page++) {
    const { data } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    const users = data?.users ?? [];
    users.forEach((u) => map.set(u.id, u.email ?? ""));
    if (users.length < 1000) break;
  }
  return map;
}

const subLabel: Record<string, string> = {
  submitted: "Awaiting review",
  approved: "Reviewed",
  rejected: "Changes requested",
};

export async function GET(request: NextRequest, { params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new NextResponse("Unauthorized", { status: 401 });
  const { data: me } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (me?.role !== "admin") return new NextResponse("Forbidden", { status: 403 });

  const sp = request.nextUrl.searchParams;
  const batch = sp.get("batch") ?? "all";
  const status = sp.get("status") ?? "all";

  const [emails, profiles] = await Promise.all([
    emailMap(),
    fetchAll((from, to) =>
      supabase
        .from("profiles")
        .select("id, full_name, phone, college, course, year, created_at")
        .eq("role", "student")
        .order("created_at", { ascending: false })
        .order("id")
        .range(from, to)
    ),
  ]);
  const prof = new Map<string, any>(profiles.map((p) => [p.id, p]));

  if (type === "students") {
    return csvResponse(
      "students",
      ["Name", "Email", "Phone", "College", "Course", "Year", "Registered (IST)"],
      profiles.map((p) => [p.full_name, emails.get(p.id), p.phone, p.college, p.course, p.year, ist(p.created_at)])
    );
  }

  if (type === "applications") {
    const rows = await fetchAll((from, to) => {
      let q: any = supabase
        .from("applications")
        .select("id, student_id, status, payment_status, applied_at, batch_id, batches(name), internships(title, fee)")
        .order("applied_at", { ascending: false })
        .order("id")
        .range(from, to);
      if (batch === "none") q = q.is("batch_id", null);
      else if (batch !== "all") q = q.eq("batch_id", batch);
      if (["pending", "approved", "rejected"].includes(status)) q = q.eq("status", status);
      return q;
    });

    return csvResponse(
      "applications",
      ["Student", "Email", "Phone", "College", "Course", "Year", "Internship", "Batch", "Application status", "Payment status", "Fee (INR)", "Applied (IST)"],
      rows.map((a) => {
        const p = prof.get(a.student_id) ?? {};
        return [
          p.full_name,
          emails.get(a.student_id),
          p.phone,
          p.college,
          p.course,
          p.year,
          a.internships?.title,
          a.batches?.name ?? "",
          a.status,
          a.payment_status,
          a.internships?.fee,
          ist(a.applied_at),
        ];
      })
    );
  }

  if (type === "scores") {
    const rows = await fetchAll((from, to) => {
      let q: any = supabase
        .from("submissions")
        .select(
          "status, score, feedback, submitted_at, reviewed_at, tasks(day_number, title), applications!inner(student_id, batch_id, internships(title), batches(name))"
        )
        .order("submitted_at", { ascending: false })
        .order("id")
        .range(from, to);
      if (batch === "none") q = q.is("applications.batch_id", null);
      else if (batch !== "all") q = q.eq("applications.batch_id", batch);
      return q;
    });

    return csvResponse(
      "task-scores",
      ["Student", "Email", "Internship", "Batch", "Task", "Task title", "Status", "Score", "Submitted (IST)", "Reviewed (IST)", "Feedback"],
      rows.map((s) => {
        const a = s.applications ?? {};
        const p = prof.get(a.student_id) ?? {};
        return [
          p.full_name,
          emails.get(a.student_id),
          a.internships?.title,
          a.batches?.name ?? "",
          s.tasks?.day_number,
          s.tasks?.title,
          subLabel[s.status] ?? s.status,
          s.score ?? "",
          ist(s.submitted_at),
          ist(s.reviewed_at),
          s.feedback ?? "",
        ];
      })
    );
  }

  return new NextResponse("Not found", { status: 404 });
}