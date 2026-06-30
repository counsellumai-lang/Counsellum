"use client";

import { useState } from "react";
import Link from "next/link";
import { Panel, Pill } from "@/components/ui";
import { DraftDocumentView } from "@/components/matter/DraftDocumentView";
import { exportWord, printPdf } from "@/lib/exportDoc";
import { formatLong } from "@/lib/format";
import type { DraftSession } from "@/data/db";

export function DraftHistory({ sessions }: { sessions: DraftSession[] }) {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>(sessions[0]?.id ?? "");

  const q = query.trim().toLowerCase();
  const filtered = q
    ? sessions.filter((s) =>
        `${s.doc.templateName} ${s.template} ${s.tone} ${s.prompt} ${s.matterName ?? ""}`
          .toLowerCase()
          .includes(q),
      )
    : sessions;
  const selected = filtered.find((s) => s.id === selectedId) ?? filtered[0] ?? null;

  return (
    <div>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search past drafts by type, matter or instruction…"
        className="h-10 w-full rounded-sm border border-ink-line bg-ink-panel px-4 text-sm text-cream-text placeholder:text-cream-faint focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold/60"
      />

      <div className="mt-6 grid grid-cols-[20rem_1fr] gap-6">
        {/* list */}
        <div className="space-y-2">
          {filtered.length === 0 ? (
            <p className="text-sm text-cream-faint">No drafts match your search.</p>
          ) : (
            filtered.map((s) => {
              const active = selected?.id === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => setSelectedId(s.id)}
                  className={
                    "w-full rounded-md border p-4 text-left transition-colors " +
                    (active
                      ? "border-gold/60 bg-ink-raised"
                      : "border-ink-line bg-ink-panel hover:border-cream-text/25")
                  }
                >
                  <p className="truncate font-medium text-cream-text">
                    {s.doc.templateName || s.template}
                  </p>
                  <p className="mt-1 truncate text-xs text-cream-faint">
                    {s.matterName ? `${s.matterName} · ` : ""}
                    {formatLong(s.createdAt)}
                  </p>
                  {s.tone && (
                    <span className="mt-2 inline-block">
                      <Pill tone="neutral">{s.tone}</Pill>
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* viewer */}
        <div>
          {selected ? (
            <div>
              <div className="flex items-center gap-3">
                {selected.matterId && (
                  <Link
                    href={`/matters/${selected.matterId}`}
                    className="text-sm text-cream-muted transition-colors hover:text-gold-soft"
                  >
                    Open matter →
                  </Link>
                )}
                <span className="ml-auto" />
                <button
                  onClick={() => exportWord(selected.doc)}
                  className="inline-flex h-9 items-center rounded-xs border border-cream-text/25 px-4 text-sm text-cream-text transition-colors hover:border-gold/60 hover:text-gold-soft"
                >
                  Export to Word
                </button>
                <button
                  onClick={() => printPdf(selected.doc)}
                  className="inline-flex h-9 items-center rounded-xs border border-cream-text/25 px-4 text-sm text-cream-text transition-colors hover:border-gold/60 hover:text-gold-soft"
                >
                  Export to PDF
                </button>
              </div>
              <div className="mt-4 rounded-md border border-ink-line bg-ink-raised/40 p-8">
                <DraftDocumentView doc={selected.doc} />
              </div>
            </div>
          ) : (
            <Panel className="px-6 py-12 text-center text-sm text-cream-faint">
              Select a draft to view it.
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}
