"use client";

import { useState } from "react";
import { Panel, Pill, SectionLabel } from "@/components/ui";
import { CPR_REFERENCE } from "@/lib/cprReference";

export default function CprReferencePage() {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const rules = q
    ? CPR_REFERENCE.filter((r) =>
        `${r.rule} ${r.title} ${r.part} ${r.summary}`.toLowerCase().includes(q),
      )
    : CPR_REFERENCE;

  return (
    <div className="mx-auto max-w-5xl px-10 py-12">
      <SectionLabel>Reference</SectionLabel>
      <h1 className="mt-3 font-serif text-5xl tracking-tight text-cream-text">
        CPR quick reference
      </h1>
      <p className="mt-3 max-w-xl text-cream-muted">
        Plain-English summaries of the Civil Procedure Rules a high-street
        practice reaches for most.
      </p>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search the rules — e.g. “Part 36”, “service”, “sanctions”…"
        className="mt-8 h-11 w-full rounded-sm border border-ink-line bg-ink-panel px-4 text-sm text-cream-text placeholder:text-cream-faint focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold/60"
      />

      <div className="mt-8 space-y-3">
        {rules.length === 0 ? (
          <Panel className="px-6 py-12 text-center text-sm text-cream-faint">
            No rules match “{query}”.
          </Panel>
        ) : (
          rules.map((r) => (
            <Panel key={r.id} className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-xs text-gold">{r.rule}</p>
                  <h2 className="mt-1 font-serif text-xl text-cream-text">
                    {r.title}
                  </h2>
                </div>
                <Pill tone="neutral">{r.part}</Pill>
              </div>
              <p className="mt-3 leading-relaxed text-cream-muted">{r.summary}</p>
            </Panel>
          ))
        )}
      </div>

      <p className="mt-8 text-xs leading-relaxed text-cream-faint">
        These are plain-English summaries for quick orientation — not the rules
        themselves and not legal advice. Always check the current rule text on
        legislation.gov.uk before relying on it.
      </p>
    </div>
  );
}
