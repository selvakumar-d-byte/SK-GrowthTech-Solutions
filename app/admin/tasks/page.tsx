import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui";
import TaskForm from "@/components/TaskForm";
import { updateTask } from "@/app/admin/content-actions";

const PLACEHOLDER = "Full task instructions will appear here.";

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{ internship?: string; saved?: string; error?: string }>;
}) {
  const { internship: slug, saved, error } = await searchParams;
  const supabase = await createClient();

  const { data: internships } = await supabase.from("internships").select("id, title, slug").order("title");
  const list = internships ?? [];
  const current = list.find((i) => i.slug === slug) ?? list[0];

  const { data: tasks } = current
    ? await supabase
        .from("tasks")
        .select("id, day_number, title, description")
        .eq("internship_id", current.id)
        .order("day_number")
    : { data: [] as any[] };

  const ready = (t: any) => !!t.description && t.description.trim() !== PLACEHOLDER && t.description.trim().length > 40;
  const readyCount = (tasks ?? []).filter(ready).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tasks"
        subtitle="Edit the title and instructions of each task. Students see changes immediately once a task is unlocked for them."
      />

      <div className="flex flex-wrap gap-2">
        {list.map((i) => (
          <Link
            key={i.id}
            href={`/admin/tasks?internship=${i.slug}`}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              current?.id === i.id ? "bg-[#111] text-white" : "bg-white text-gray-700 ring-1 ring-gray-200 hover:bg-gray-100"
            }`}
          >
            {i.title}
          </Link>
        ))}
      </div>

      {current && (
        <div className="text-sm text-gray-600">
          <b>{readyCount}</b> of {tasks?.length ?? 0} tasks have instructions.
        </div>
      )}

      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {saved && <p className="rounded-xl bg-[#e6f6d3] px-4 py-3 text-sm text-[#2f6b0f]">Task {saved} saved.</p>}

      <div className="space-y-3">
        {(tasks ?? []).map((t: any) => (
          <details
            key={t.id}
            open={saved === String(t.day_number) || (!!error && !saved && t.day_number === 1)}
            className="group rounded-2xl border border-gray-200 bg-white"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 [&::-webkit-details-marker]:hidden">
              <div className="flex min-w-0 items-center gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 font-bold">
                  {t.day_number}
                </span>
                <span className="truncate font-bold">{t.title}</span>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                    ready(t)
                      ? "bg-[#e6f6d3] text-[#2f6b0f] ring-[#c5e8a0]"
                      : "bg-amber-50 text-amber-700 ring-amber-200"
                  }`}
                >
                  {ready(t) ? "Ready" : "Needs content"}
                </span>
                <span className="text-gray-400 transition group-open:rotate-180">▾</span>
              </div>
            </summary>

            <div className="border-t border-gray-200 p-5">
              <TaskForm
                action={updateTask}
                taskId={t.id}
                slug={current!.slug}
                day={t.day_number}
                title={t.title}
                description={t.description ?? ""}
              />
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}