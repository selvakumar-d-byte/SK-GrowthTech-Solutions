"use client";

import { useState } from "react";
import { banStudent, unbanStudent, deleteStudent } from "@/app/admin/student-actions";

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
      <div className="text-xs font-semibold uppercase tracking-widest text-red-700">Danger zone</div>

      {/* Ban / unban */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1 basis-56">
          <div className="font-semibold">{banned ? "This account is banned" : "Ban this student"}</div>
          <p className="mt-0.5 text-sm text-gray-600">
            {banned
              ? "The student cannot log in. Their data is kept, and you can allow them back at any time."
              : "The student will not be able to log in. Their data is kept, and you can unban them later."}
          </p>
        </div>
        <form action={banned ? unbanStudent : banStudent}>
          <input type="hidden" name="student_id" value={studentId} />
          <input type="hidden" name="q" value={q} />
          <button
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
              banned
                ? "bg-[#7ed03b] text-[#111] hover:brightness-95"
                : "border border-red-300 bg-white text-red-700 hover:bg-red-50"
            }`}
          >
            {banned ? "Unban student" : "Ban student"}
          </button>
        </form>
      </div>

      <div className="my-5 border-t border-red-200" />

      {/* Delete */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1 basis-56">
          <div className="font-semibold">Delete this student</div>
          <p className="mt-0.5 text-sm text-gray-600">
            Permanently removes the account, applications, task submissions, scores and feedback. This cannot be undone.
            Banning is safer if you may need the data later.
          </p>
        </div>
        {!open && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50"
          >
            Delete student
          </button>
        )}
      </div>

      {open && (
        <form action={deleteStudent} className="mt-4 space-y-3 rounded-xl border border-red-200 bg-white p-4">
          <input type="hidden" name="student_id" value={studentId} />
          <input type="hidden" name="q" value={q} />
          <p className="text-sm text-gray-700">
            To permanently delete <b>{name}</b>, type <b>DELETE</b> below.
          </p>
          <input
            name="confirm"
            value={text}
            onChange={(e) => setText(e.target.value)}
            autoComplete="off"
            placeholder="DELETE"
            className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-red-400"
          />
          <div className="flex gap-2">
            <button
              disabled={text !== "DELETE"}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Delete permanently
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setText("");
              }}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}