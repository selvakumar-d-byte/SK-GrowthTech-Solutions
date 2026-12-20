import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Alert, EmptyState, PageHeader, Pill, ProgressBar } from "@/components/ui";
import TaskForm from "@/components/TaskForm";
import { updateTask } from "@/app/admin/content-actions";
import { ui } from "@/lib/admin-ui";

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

  const ready = (t: any) =>
    !!t.description && t.description.trim() !== PLACEHOLDER && t.description.trim().length > 40;
  const taskList = tasks ?? [];
  const readyCount = taskList.filter(ready).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tasks"
        subtitle="Edit the title and instructions of each task. Students see changes as soon as a task is unlocked for them."
      />

      {list.length === 0 ? (
        <div className={ui.card}>
          <EmptyState title="No internships" description="Create an internship first to manage its tasks." />
        </div>
      ) : (
        <>
          <div className="inline-flex max-w-full flex-wrap gap-1 rounded-xl bg-[#F3F4F1] p-1">
            {list.map((i) => (
              <Link
                key={i.id}
                href={`/admin/tasks?internship=${i.slug}`}
                aria-current={current?.id === i.id ? "page" : undefined}
                className={`inline-flex h-8 items-center rounded-lg px-3.5 text-[13px] font-semibold transition ${
                  current?.id === i.id
                    ? "bg-white text-[#171717] shadow-sm ring-1 ring-[#E5E7E4]"
                    : "text-[#737373] hover:text-[#171717]"
                }`}
              >
                {i.title}
              </Link>
            ))}
          </div>

          <div className={`${ui.card} p-5`}>
            <div className="flex items-center justify-between text-sm font-semibold">
              <span>Instructions written</span>
              <span className="text-[#737373]">
                {readyCount} of {taskList.length} tasks
              </span>
            </div>
            <ProgressBar value={readyCount} max={taskList.length} className="mt-2.5" />
          </div>

          {error && <Alert tone="error">{error}</Alert>}
          {saved && <Alert tone="success">Task {saved} saved.</Alert>}

          <div className="space-y-3">
            {taskList.map((t: any) => (
              <details
                key={t.id}
                open={saved === String(t.day_number) || (!!error && !saved && t.day_number === 1)}
                className={`group ${ui.card}`}
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 [&::-webkit-details-marker]:hidden">
                  <div className="flex min-w-0 items-center gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F3F4F1] font-bold">
                      {t.day_number}
                    </span>
                    <span className="truncate font-bold text-[#171717]">{t.title}</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <Pill tone={ready(t) ? "approved" : "pending"}>{ready(t) ? "Ready" : "Needs content"}</Pill>
                    <span className="text-[#A3A3A3] transition group-open:rotate-180">▾</span>
                  </div>
                </summary>

                <div className="border-t border-[#E5E7E4] p-5">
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
        </>
      )}
    </div>
  );
}