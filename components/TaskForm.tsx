"use client";

import { useState } from "react";

const TEMPLATE = `Objective:


Tasks:
1. 
2. 
3. 

Expected output:


Submission:
Share a link to your work (Google Drive, GitHub, etc.).`;

export default function TaskForm({
  action,
  taskId,
  slug,
  day,
  title,
  description,
}: {
  action: (formData: FormData) => void | Promise<void>;
  taskId: string;
  slug: string;
  day: number;
  title: string;
  description: string;
}) {
  const [desc, setDesc] = useState(description);
  const input = "w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#6db52e]";

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="task_id" value={taskId} />
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="day" value={day} />

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-gray-700">Title</label>
        <input name="title" required defaultValue={title} maxLength={120} className={input} />
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between gap-3">
          <label className="text-sm font-semibold text-gray-700">Description (shown to students)</label>
          {desc.trim() === "" && (
            <button
              type="button"
              onClick={() => setDesc(TEMPLATE)}
              className="text-xs font-semibold text-[#2f6b0f] underline"
            >
              Insert template
            </button>
          )}
        </div>
        <textarea
          name="description"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          rows={14}
          maxLength={8000}
          className={`${input} font-mono leading-relaxed`}
        />
        <div className="mt-1 text-right text-xs text-gray-400">{desc.length} / 8000</div>
      </div>

      <button className="rounded-full bg-[#7ed03b] px-8 py-2.5 text-sm font-bold transition hover:brightness-95">
        Save task
      </button>
    </form>
  );
}