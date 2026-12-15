"use client";

import { useEffect, useState } from "react";
import { bulkApplications } from "@/app/admin/bulk-actions";

export default function BulkBar({
  batches,
  defaultBatchId,
  back,
}: {
  batches: { id: string; name: string }[];
  defaultBatchId?: string | null;
  back: string;
}) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const update = () =>
      setCount(document.querySelectorAll('input[name="ids"]:checked').length);
    document.addEventListener("change", update);
    update();
    return () => document.removeEventListener("change", update);
  }, []);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    const op = ((e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)?.value;
    const msg =
      op === "approve"
        ? `Approve ${count} selected application${count === 1 ? "" : "s"}?`
        : `Mark ${count} selected application${count === 1 ? "" : "s"} as paid?`;
    if (!window.confirm(msg)) e.preventDefault();
  }

  const disabled = count === 0;

  return (
    <form
      id="bulk-form"
      action={bulkApplications}
      onSubmit={onSubmit}
      className="flex flex-wrap items-center gap-3 border-b border-gray-200 bg-gray-50 px-4 py-3"
    >
      <input type="hidden" name="back" value={back} />
      <span className="text-sm font-semibold text-gray-700">
        {count === 0 ? "Select applications below" : `${count} selected`}
      </span>

      <select
        name="batch_id"
        defaultValue={defaultBatchId ?? ""}
        aria-label="Batch for approved students"
        className="max-w-[180px] rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-xs"
      >
        <option value="">No batch</option>
        {batches.map((b) => (
          <option key={b.id} value={b.id}>
            {b.name}
          </option>
        ))}
      </select>

      <button
        name="op"
        value="approve"
        disabled={disabled}
        className="rounded-lg bg-[#7ed03b] px-3.5 py-1.5 text-xs font-semibold transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Approve selected
      </button>
      <button
        name="op"
        value="paid"
        disabled={disabled}
        className="rounded-lg border border-gray-300 bg-white px-3.5 py-1.5 text-xs font-semibold transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Mark paid
      </button>
    </form>
  );
}