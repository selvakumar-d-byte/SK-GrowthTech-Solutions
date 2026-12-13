import { setApplicationStatus } from "@/app/admin/actions";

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
        className="max-w-[150px] rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-xs"
      >
        <option value="">No batch</option>
        {batches.map((b) => (
          <option key={b.id} value={b.id}>
            {b.name}
          </option>
        ))}
      </select>
      <button className="rounded-lg bg-[#7ed03b] px-3 py-1.5 text-xs font-semibold text-[#111] transition hover:brightness-95">
        Approve
      </button>
    </form>
  );
}