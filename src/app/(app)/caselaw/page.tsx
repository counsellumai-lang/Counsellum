import { Panel, Pill, SectionLabel } from "@/components/ui";
import { searchCaseLaw } from "@/lib/caselaw";
import { getCaseSummaries } from "@/data";
import type { CaseSummary, CaseTreatment } from "@/data";

const treatmentTone: Record<
  CaseTreatment,
  "verified" | "gold" | "urgent" | "neutral"
> = {
  "Good law": "verified",
  Applied: "gold",
  Distinguished: "neutral",
  Doubted: "urgent",
};

export default async function CaseLawPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();
  const results = query ? await searchCaseLaw(query) : [];
  const curated = getCaseSummaries();

  return (
    <div className="mx-auto max-w-5xl px-10 py-12">
      <SectionLabel>Research</SectionLabel>
      <h1 className="mt-3 font-serif text-5xl tracking-tight text-cream-text">
        Case law
      </h1>
      <p className="mt-3 max-w-xl text-cream-muted">
        Search live judgments from the National Archives&apos; Find Case Law
        service — England &amp; Wales courts and tribunals, 2001 to present.
      </p>

      <form action="/caselaw" method="get" className="mt-8 flex gap-3">
        <input
          name="q"
          defaultValue={query}
          placeholder="Search by case name, citation or principle…"
          className="h-11 flex-1 rounded-sm border border-ink-line bg-ink-panel px-4 text-sm text-cream-text placeholder:text-cream-faint focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold/60"
        />
        <button
          type="submit"
          className="inline-flex h-11 shrink-0 items-center rounded-xs bg-gold px-6 text-sm font-medium text-ink transition-colors hover:bg-gold-deep"
        >
          Search
        </button>
      </form>

      {query ? (
        <div className="mt-8 space-y-3">
          <p className="text-sm text-cream-muted">
            {results.length} {results.length === 1 ? "judgment" : "judgments"} for
            “{query}”.
          </p>
          {results.length === 0 ? (
            <Panel className="px-6 py-12 text-center text-sm text-cream-faint">
              No judgments found — try different terms, or the official search at
              caselaw.nationalarchives.gov.uk.
            </Panel>
          ) : (
            results.map((r) => (
              <Panel key={r.url} className="p-5">
                <a
                  href={r.url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-serif text-lg italic text-cream-text transition-colors hover:text-gold-soft"
                >
                  {r.title}
                </a>
                <p className="mt-1 font-mono text-xs text-cream-faint">
                  {[r.court, r.date].filter(Boolean).join(" · ") ||
                    "Find Case Law"}
                </p>
              </Panel>
            ))
          )}
        </div>
      ) : (
        <div className="mt-10">
          <SectionLabel>Frequently cited</SectionLabel>
          <div className="mt-4 space-y-3">
            {curated.map((c) => (
              <CuratedCard key={c.id} c={c} />
            ))}
          </div>
        </div>
      )}

      <p className="mt-8 text-xs leading-relaxed text-cream-faint">
        Live results come from caselaw.nationalarchives.gov.uk under the Open
        Justice Licence. Always check the subsequent treatment of an authority
        before relying on it. This is a research tool — not legal advice.
      </p>
    </div>
  );
}

function CuratedCard({ c }: { c: CaseSummary }) {
  return (
    <Panel className="p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-serif text-xl italic text-cream-text">{c.name}</h2>
          <p className="mt-1 font-mono text-xs text-cream-faint">
            {c.citation} · {c.court} · {c.year}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-2">
          <Pill tone="neutral">{c.area}</Pill>
          <Pill tone={treatmentTone[c.treatment]}>{c.treatment}</Pill>
        </div>
      </div>

      <div className="mt-4 flex items-start gap-3 rounded-sm border border-ink-line bg-ink px-4 py-3">
        <span className="mt-0.5 shrink-0 label-eyebrow text-gold/80">Ratio</span>
        <span className="text-sm text-cream-text">{c.principle}</span>
      </div>

      <p className="mt-3 leading-relaxed text-cream-muted">{c.summary}</p>
    </Panel>
  );
}
