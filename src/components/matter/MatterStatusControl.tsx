"use client";

import { updateMatterStatusAction } from "@/data/actions";

const STATUSES = ["Active", "Awaiting Response", "On Hold", "Closed"];

// Inline matter-status changer — submits the server action on change.
export function MatterStatusControl({
  matterId,
  status,
}: {
  matterId: string;
  status: string;
}) {
  return (
    <form action={updateMatterStatusAction}>
      <input type="hidden" name="matterId" value={matterId} />
      <select
        name="status"
        defaultValue={status}
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
        aria-label="Matter status"
        className="h-7 cursor-pointer rounded-xs border border-cream-text/25 bg-ink-panel px-2.5 text-xs text-cream-text transition-colors hover:border-gold/60 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold/60"
      >
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
    </form>
  );
}
