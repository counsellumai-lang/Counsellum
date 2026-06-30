import Link from "next/link";
import { AccuracyBadge, Panel, Pill, SectionLabel } from "@/components/ui";
import { getDeadlines, getMatters } from "@/data/db";
import { getCprStatus } from "@/lib/cpr";
import { dueLabel, formatLong } from "@/lib/format";

export default async function DeadlinesPage() {
  const [deadlines, matters, cpr] = await Promise.all([
    getDeadlines(),
    getMatters(),
    getCprStatus(),
  ]);
  const matterById = new Map(matters.map((m) => [m.id, m]));

  return (
    <div className="mx-auto max-w-5xl px-10 py-12">
      <div className="flex items-start justify-between gap-6">
        <div>
          <SectionLabel>Trust</SectionLabel>
          <h1 className="mt-3 font-serif text-5xl tracking-tight text-cream-text">
            Deadlines
          </h1>
          <p className="mt-3 max-w-xl text-cream-muted">
            Every date is derived from a rule — and shows which one. Nothing
            appears from nowhere.
          </p>
        </div>
        <AccuracyBadge status={cpr} className="mt-2" />
      </div>

      {deadlines.length === 0 ? (
        <Panel className="mt-9 px-6 py-12 text-center text-sm text-cream-faint">
          No deadlines yet.
        </Panel>
      ) : (
        <Panel className="mt-9 divide-y divide-ink-line">
          {deadlines.map((d) => {
            const matter = matterById.get(d.matterId);
            return (
              <div key={d.id} className="px-6 py-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-medium text-cream-text">{d.title}</p>
                    {matter && (
                      <Link
                        href={`/matters/${matter.id}`}
                        className="mt-1 inline-block text-sm text-cream-faint transition-colors hover:text-gold-soft"
                      >
                        {matter.name}
                      </Link>
                    )}
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <span className="text-cream-text">{formatLong(d.dueDate)}</span>
                    <Pill tone={d.urgent ? "urgent" : "neutral"}>
                      {dueLabel(d.dueDate)}
                    </Pill>
                  </div>
                </div>

                {/* Rule derivation — the core trust story */}
                <div className="mt-4 flex items-start gap-3 rounded-sm border border-ink-line bg-ink px-4 py-3">
                  <span className="mt-0.5 shrink-0 font-mono text-xs text-gold">
                    {d.cprRule}
                  </span>
                  <span className="text-sm text-cream-muted">{d.derivedFrom}</span>
                </div>
              </div>
            );
          })}
        </Panel>
      )}

      <p className="mt-6 text-xs leading-relaxed text-cream-faint">
        CPR information is checked live against legislation.gov.uk. Always verify
        deadlines against the current rules before filing or serving. This is a
        research and drafting tool — not legal advice.
      </p>
    </div>
  );
}
