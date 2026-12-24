"use client";

import { useState } from "react";
import type { ReportReason } from "@/lib/useMatch";

const REASONS: { value: ReportReason; label: string }[] = [
  { value: "nudity", label: "Nudity or sexual content" },
  { value: "harassment", label: "Harassment, hate or threats" },
  { value: "underage", label: "Appears to be under 18" },
  { value: "spam", label: "Spam or advertising" },
  { value: "other", label: "Something else" },
];

export function ReportDialog({
  onSubmit,
  onClose,
}: {
  onSubmit: (reason: ReportReason) => void;
  onClose: () => void;
}) {
  const [reason, setReason] = useState<ReportReason | null>(null);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-title"
    >
      <div className="w-full max-w-sm rounded-2xl bg-zinc-900 p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <h2 id="report-title" className="text-lg font-semibold">
          Report stranger
        </h2>
        <p className="mt-1 text-sm text-zinc-400">
          The chat will end and you&apos;ll be matched with someone new.
        </p>
        <div className="mt-4 space-y-2">
          {REASONS.map((r) => (
            <label
              key={r.value}
              className="flex cursor-pointer items-center gap-3 rounded-lg bg-zinc-800 px-3 py-2 hover:bg-zinc-700"
            >
              <input
                type="radio"
                name="reason"
                value={r.value}
                checked={reason === r.value}
                onChange={() => setReason(r.value)}
                className="accent-rose-500"
              />
              {r.label}
            </label>
          ))}
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onClose} className="rounded-lg px-4 py-2 hover:bg-zinc-800">
            Cancel
          </button>
          <button
            onClick={() => reason && onSubmit(reason)}
            disabled={!reason}
            className="rounded-lg bg-rose-700 px-4 py-2 font-medium hover:bg-rose-600 disabled:opacity-40"
          >
            Submit report
          </button>
        </div>
      </div>
    </div>
  );
}
