import { setApplicationStatus } from "@/app/admin/actions";
import SubmitButton from "@/components/SubmitButton";
import { btn, ui } from "@/lib/admin-ui";

export default function ApproveForm({
  applicationId,
  batches,
  defaultBatchId,
}: {
  applicationId: string;
  batches: { id: string; name: string }[];
  defaultBatchId?: string | null;
}) {
  return (
    <form action={setApplicationStatus} className="flex items-center gap-2">
      <input type="hidden" name="application_id" value={applicationId} />
      <input type="hidden" name="status" value="approved" />
      <select
        name="batch_id"
        defaultValue={defaultBatchId ?? ""}
        aria-label="Batch"
        className={`${ui.selectSm} w-[140px]`}
      >
        <option value="">No batch</option>
        {batches.map((b) => (
          <option key={b.id} value={b.id}>
            {b.name}
          </option>
        ))}
      </select>
      <SubmitButton pendingText="Approving..." className={btn("success")}>
        Approve
      </SubmitButton>
    </form>
  );
}