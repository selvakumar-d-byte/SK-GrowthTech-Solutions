"use client";

import { useEffect, useRef, useState } from "react";
import { bulkApplications } from "@/app/admin/bulk-actions";
import ConfirmModal from "@/components/ConfirmModal";
import SubmitButton from "@/components/SubmitButton";
import { btn, ui } from "@/lib/admin-ui";

type Op = "approve" | "paid";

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
  const [batchId, setBatchId] = useState(defaultBatchId ?? "");
  const [pendingOp, setPendingOp] = useState<Op | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const submitter = useRef<HTMLButtonElement | null>(null);
  const confirmed = useRef(false);

  useEffect(() => {
    const update = () => setCount(document.querySelectorAll('input[name="ids"]:checked').length);
    document.addEventListener("change", update);
    update();
    return () => document.removeEventListener("change", update);
  }, []);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    if (confirmed.current) {
      confirmed.current = false;
      return;
    }
    e.preventDefault();
    const s = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    submitter.current = s;
    setPendingOp(((s?.value as Op) ?? null) || null);
  }

  function confirm() {
    confirmed.current = true;
    setPendingOp(null);
    formRef.current?.requestSubmit(submitter.current ?? undefined);
  }

  const batchName = batches.find((b) => b.id === batchId)?.name;
  const noun = `${count} application${count === 1 ? "" : "s"}`;
  const disabled = count === 0;

  return (
    <>
      <form
        id="bulk-form"
        ref={formRef}
        action={bulkApplications}
        onSubmit={onSubmit}
        className="flex flex-wrap items-center gap-3 border-b border-[#E5E7E4] bg-[#F7F8F6] px-4 py-3"
      >
        <input type="hidden" name="back" value={back} />

        <span className={`text-sm font-semibold ${count ? "text-[#171717]" : "text-[#737373]"}`}>
          {count === 0 ? "Select applications to use bulk actions" : `${count} selected`}
        </span>

        <div className="ml-auto flex flex-wrap items-center gap-2">
          <select
            name="batch_id"
            value={batchId}
            onChange={(e) => setBatchId(e.target.value)}
            aria-label="Batch for approved students"
            className={`${ui.selectSm} w-[170px]`}
          >
            <option value="">No batch</option>
            {batches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
          <SubmitButton name="op" value="approve" disabled={disabled} className={btn("success")}>
            Approve selected
          </SubmitButton>
          <SubmitButton name="op" value="paid" disabled={disabled} className={btn("secondary")}>
            Mark paid
          </SubmitButton>
        </div>
      </form>

      <ConfirmModal
        open={pendingOp === "approve"}
        title={`Approve ${noun}?`}
        description={`The selected applications will be approved${
          batchName ? ` and assigned to ${batchName}` : " without a batch"
        }.`}
        confirmLabel="Approve"
        onConfirm={confirm}
        onCancel={() => setPendingOp(null)}
      />
      <ConfirmModal
        open={pendingOp === "paid"}
        title={`Mark ${noun} as paid?`}
        description="Their payment status will be set to verified, and any pending UTR proofs will be closed."
        confirmLabel="Mark paid"
        onConfirm={confirm}
        onCancel={() => setPendingOp(null)}
      />
    </>
  );
}