"use client";

import { useState } from "react";
import { reviewSubmission } from "@/app/manage/actions";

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
    <form action={reviewSubmission} className="mt-3 space-y-2">
      <input type="hidden" name="submission_id" value={submissionId} />
      <input type="hidden" name="application_id" value={applicationId} />
      <input
        name="score"
        type="number"
        min={0}
        max={100}
        value={score}
        onChange={(e) => setScore(e.target.value)}
        placeholder="Score (0 to 100)"
        className="w-44 rounded-xl border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#6db52e]"
      />
      <textarea
        name="feedback"
        value={feedback}
        onChange={(e) => setFeedback(e.target.value)}
        rows={3}
        placeholder="Write feedback for the student (required)"
        className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#6db52e]"
      />
      <div className="flex gap-2">
        <button
          name="decision"
          value="approved"
          disabled={!okScore || !okFeedback}
          className="rounded-full bg-[#7ed03b] px-5 py-2 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-40"
        >
          Approve and score
        </button>
        <button
          name="decision"
          value="rejected"
          disabled={!okFeedback}
          className="rounded-full border border-red-300 px-5 py-2 text-xs font-bold text-red-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Request changes
        </button>
      </div>
    </form>
  );
}