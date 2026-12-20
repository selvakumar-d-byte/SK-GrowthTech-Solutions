"use client";

import { useMemo, useRef, useState } from "react";
import { bulkUnlock } from "@/app/manage/bulk-actions";
import ConfirmModal from "@/components/ConfirmModal";
import SubmitButton from "@/components/SubmitButton";
import { Avatar, EmptyState, Pill } from "@/components/ui";
import { btn, ui } from "@/lib/admin-ui";

export type BulkRow = {
  id: string;
  name: string;
  batch: string;
  payment: string;
  state: "eligible" | "already" | "unpaid";
};

const stateInfo = {
  eligible: { text: "Ready to unlock", tone: "approved" },
  already: { text: "Already unlocked", tone: "neutral" },
  unpaid: { text: "Payment not verified", tone: "pending" },
} as const;

type View = "all" | "eligible" | "already" | "unpaid";

export default function BulkUnlockTable({
  rows,
  internshipId,
  internshipTitle,
  batch,
  day,
  days,
  taskLabel,
}: {
  rows: BulkRow[];
  internshipId: string;
  internshipTitle: string;
  batch: string;
  day: number;
  days: number;
  taskLabel: string;
}) {
  const eligibleIds = useMemo(() => rows.filter((r) => r.state === "eligible").map((r) => r.id), [rows]);
  const [selected, setSelected] = useState<Set<string>>(() => new Set(eligibleIds));
  const [view, setView] = useState<View>("all");
  const [open, setOpen] = useState(false);
  const [deadlineText, setDeadlineText] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const confirmed = useRef(false);

  const counts = {
    all: rows.length,
    eligible: eligibleIds.length,
    already: rows.filter((r) => r.state === "already").length,
    unpaid: rows.filter((r) => r.state === "unpaid").length,
  };
  const visible = view === "all" ? rows : rows.filter((r) => r.state === view);
  const allTicked = eligibleIds.length > 0 && selected.size === eligibleIds.length;

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    if (confirmed.current) {
      confirmed.current = false;
      return;
    }
    e.preventDefault();
    const when = new Date(Date.now() + days * 86400000).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Kolkata",
    });
    setDeadlineText(when);
    setOpen(true);
  }

  function confirm() {
    confirmed.current = true;
    setOpen(false);
    formRef.current?.requestSubmit();
  }

  const n = selected.size;
  const students = `${n} student${n === 1 ? "" : "s"}`;
  const views: [View, string][] = [
    ["all", "All"],
    ["eligible", "Ready"],
    ["already", "Already unlocked"],
    ["unpaid", "Payment pending"],
  ];

  return (
    <div className={`${ui.card} overflow-hidden`}>
      <form
        ref={formRef}
        action={bulkUnlock}
        onSubmit={onSubmit}
        className="flex flex-col gap-3 border-b border-[#E5E7E4] bg-[#F7F8F6] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <input type="hidden" name="internship" value={internshipId} />
        <input type="hidden" name="batch" value={batch} />
        <input type="hidden" name="day" value={day} />
        <input type="hidden" name="days" value={days} />
        <input type="hidden" name="scoped" value="1" />
        {[...selected].map((id) => (
          <input key={id} type="hidden" name="ids" value={id} />
        ))}

        <div className="flex flex-wrap items-center gap-3">
          <span className={`text-sm font-semibold ${n ? "text-[#171717]" : "text-[#737373]"}`}>
            {n} of {eligibleIds.length} ready students selected
          </span>
          <button
            type="button"
            onClick={() => setSelected(new Set(eligibleIds))}
            disabled={eligibleIds.length === 0 || allTicked}
            className="text-xs font-semibold text-[#2F6B0F] underline disabled:no-underline disabled:opacity-40"
          >
            Select all
          </button>
          <button
            type="button"
            onClick={() => setSelected(new Set())}
            disabled={n === 0}
            className="text-xs font-semibold text-[#525252] underline disabled:no-underline disabled:opacity-40"
          >
            Clear
          </button>
        </div>

        <SubmitButton pendingText="Unlocking..." disabled={n === 0} className={btn("primary", "h-10 px-5")}>
          Unlock for {students}
        </SubmitButton>
      </form>

      <div className="flex flex-wrap gap-1 border-b border-[#E5E7E4] p-3">
        {views.map(([key, text]) => (
          <button
            key={key}
            type="button"
            onClick={() => setView(key)}
            aria-pressed={view === key}
            className={`inline-flex h-8 items-center gap-2 rounded-lg px-3 text-[13px] font-semibold transition ${
              view === key ? "bg-[#111] text-white" : "text-[#737373] hover:bg-[#F3F4F1]"
            }`}
          >
            {text}
            <span className={view === key ? "text-white/70" : "text-[#A3A3A3]"}>{counts[key]}</span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState title="No students in this view" description="Try a different filter." />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="bg-[#FAFAF8]">
              <tr>
                <th className="w-12 px-4 py-3">
                  <input
                    type="checkbox"
                    aria-label="Select all ready students"
                    checked={allTicked}
                    disabled={eligibleIds.length === 0}
                    onChange={() => setSelected(allTicked ? new Set() : new Set(eligibleIds))}
                    className="h-4 w-4 cursor-pointer rounded border-gray-300 accent-[#111]"
                  />
                </th>
                <th className={ui.th}>Student</th>
                <th className={ui.th}>Batch</th>
                <th className={ui.th}>Payment</th>
                <th className={ui.th}>Status</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => {
                const info = stateInfo[r.state];
                const can = r.state === "eligible";
                return (
                  <tr
                    key={r.id}
                    className={`border-t border-[#EEF0EC] transition hover:bg-[#FAFBF9] ${can ? "" : "text-[#737373]"}`}
                  >
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selected.has(r.id)}
                        disabled={!can}
                        onChange={() => toggle(r.id)}
                        aria-label={`Select ${r.name}`}
                        className="h-4 w-4 cursor-pointer rounded border-gray-300 accent-[#111] disabled:cursor-not-allowed"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={r.name} size="sm" />
                        <span className="max-w-[260px] truncate font-semibold text-[#171717]" title={r.name}>
                          {r.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">{r.batch}</td>
                    <td className="px-4 py-3">{r.payment}</td>
                    <td className="px-4 py-3">
                      <Pill tone={info.tone}>{info.text}</Pill>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={open}
        title={`Unlock ${taskLabel} for ${students}?`}
        confirmLabel="Unlock"
        onConfirm={confirm}
        onCancel={() => setOpen(false)}
      >
        <dl className="mt-4 space-y-2 rounded-xl bg-[#F7F8F6] p-4 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-[#737373]">Internship</dt>
            <dd className="text-right font-semibold">{internshipTitle}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[#737373]">Task</dt>
            <dd className="text-right font-semibold">{taskLabel}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[#737373]">Students</dt>
            <dd className="text-right font-semibold">{n}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[#737373]">Deadline</dt>
            <dd className="text-right font-semibold">
              {days} day{days === 1 ? "" : "s"} from now
              <span className="block text-xs font-normal text-[#737373]">{deadlineText}</span>
            </dd>
          </div>
        </dl>
        <p className="mt-3 text-xs text-[#737373]">
          Students whose payment is not verified, or who already have this task, are never changed.
        </p>
      </ConfirmModal>
    </div>
  );
}