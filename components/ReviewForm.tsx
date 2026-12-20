"use client";

import { useState } from "react";
import { reviewSubmission } from "@/app/manage/actions";
import SubmitButton from "@/components/SubmitButton";
import { btn, ui } from "@/lib/admin-ui";

export default function ReviewForm({
  submissionId,
  applicationId,
}: {
  submissionId: string;
  applicationId: string;
}) {
  const [score, setScore] = useState("");
  const [feedback, setFeedback] = useState("");

  const n = Number(score);
  const okScore = score !== "" && n >= 0 && n <= 100;
  const okFeedback = feedback.trim().length > 0;

  return (
    <form action={reviewSubmission} className="mt-4 space-y-3 border-t border-[#EEF0EC] pt-4">
      <input type="hidden" name="submission_id" value={submissionId} />
      <input type="hidden" name="application_id" value={applicationId} />

      <div className="grid gap-3 sm:grid-cols-[170px_1fr]">
        <div>
          <label className={ui.label}>Score (0 to 100)</label>
          <input
            name="score"
            type="number"
            min={0}
            max={100}
            value={score}
            onChange={(e) => setScore(e.target.value)}
            placeholder="e.g. 85"
            className={ui.input}
          />
        </div>
        <div>
          <label className={ui.label}>Feedback (required)</label>
          <textarea
            name="feedback"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            rows={3}
            placeholder="Write feedback for the student"
            className={ui.textarea}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <SubmitButton
          name="decision"
          value="approved"
          pendingText="Saving..."
          disabled={!okScore || !okFeedback}
          className={btn("success", "h-10 px-5")}
        >
          Approve and score
        </SubmitButton>
        <SubmitButton
          name="decision"
          value="rejected"
          pendingText="Saving..."
          disabled={!okFeedback}
          className={btn("danger", "h-10 px-5")}
        >
          Request changes
        </SubmitButton>
      </div>
    </form>
  );
}