"use client";

import { useState } from "react";
import { banStudent, unbanStudent, deleteStudent } from "@/app/admin/student-actions";
import SubmitButton from "@/components/SubmitButton";
import { btn, ui } from "@/lib/admin-ui";

export default function DangerZone({
  studentId,
  name,
  banned,
  q,
}: {
  studentId: string;
  name: string;
  banned: boolean;
  q: string;
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");

  return (
    <section className="rounded-2xl border border-red-200 bg-red-50/40 p-5">
      <div className="text-xs font-semibold uppercase tracking-wider text-red-700">Danger zone</div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1 basis-56">
          <div className="font-semibold text-[#171717]">{banned ? "This account is banned" : "Ban this student"}</div>
          <p className="mt-0.5 text-sm text-[#737373]">
            {banned
              ? "The student cannot log in. Their data is kept, and you can allow them back at any time."
              : "The student will not be able to log in. Their data is kept, and you can unban them later."}
          </p>
        </div>
        <form action={banned ? unbanStudent : banStudent}>
          <input type="hidden" name="student_id" value={studentId} />
          <input type="hidden" name="q" value={q} />
          <SubmitButton pendingText="Saving..." className={btn(banned ? "success" : "danger", "h-10")}>
            {banned ? "Unban student" : "Ban student"}
          </SubmitButton>
        </form>
      </div>

      <div className="my-5 border-t border-red-200" />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1 basis-56">
          <div className="font-semibold text-[#171717]">Delete this student</div>
          <p className="mt-0.5 text-sm text-[#737373]">
            Permanently removes the account, applications, task submissions, scores and feedback. This cannot be undone.
            Banning is safer if you may need the data later.
          </p>
        </div>
        {!open && (
          <button type="button" onClick={() => setOpen(true)} className={btn("danger", "h-10")}>
            Delete student
          </button>
        )}
      </div>

      {open && (
        <form action={deleteStudent} className="mt-4 space-y-3 rounded-xl border border-red-200 bg-white p-4">
          <input type="hidden" name="student_id" value={studentId} />
          <input type="hidden" name="q" value={q} />
          <p className="text-sm text-[#525252]">
            To permanently delete <b>{name}</b>, type <b>DELETE</b> below.
          </p>
          <input
            name="confirm"
            value={text}
            onChange={(e) => setText(e.target.value)}
            autoComplete="off"
            placeholder="DELETE"
            className={ui.input}
          />
          <div className="flex flex-wrap gap-2">
            <SubmitButton
              pendingText="Deleting..."
              disabled={text !== "DELETE"}
              className="inline-flex h-10 items-center justify-center rounded-[10px] bg-red-600 px-4 text-[13px] font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Delete permanently
            </SubmitButton>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setText("");
              }}
              className={btn("secondary", "h-10")}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}