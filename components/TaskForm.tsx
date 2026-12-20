"use client";

import { useState } from "react";
import SubmitButton from "@/components/SubmitButton";
import { btn, ui } from "@/lib/admin-ui";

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

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="task_id" value={taskId} />
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="day" value={day} />

      <div>
        <label className={ui.label}>Title</label>
        <input name="title" required defaultValue={title} maxLength={120} className={ui.input} />
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between gap-3">
          <label className="text-xs font-semibold uppercase tracking-wider text-[#737373]">
            Description (shown to students)
          </label>
          {desc.trim() === "" && (
            <button
              type="button"
              onClick={() => setDesc(TEMPLATE)}
              className="text-xs font-semibold text-[#2F6B0F] underline"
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
          className={`${ui.textarea} font-mono leading-relaxed`}
        />
        <div className="mt-1 text-right text-xs text-[#A3A3A3]">{desc.length} / 8000</div>
      </div>

      <SubmitButton pendingText="Saving..." className={btn("primary", "h-10 px-6")}>
        Save task
      </SubmitButton>
    </form>
  );
}