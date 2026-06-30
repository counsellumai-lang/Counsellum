import { Panel, SectionLabel } from "@/components/ui";
import { getDraftSessions } from "@/data/db";
import { DraftHistory } from "@/components/drafts/DraftHistory";

export default async function DraftsPage() {
  const sessions = await getDraftSessions();

  return (
    <div className="mx-auto max-w-6xl px-10 py-12">
      <SectionLabel>Workspace</SectionLabel>
      <h1 className="mt-3 font-serif text-5xl tracking-tight text-cream-text">
        Draft history
      </h1>
      <p className="mt-3 max-w-xl text-cream-muted">
        Your most recent AI drafts, saved automatically. Open one to review,
        export it, or jump back to its matter.
      </p>

      {sessions.length === 0 ? (
        <Panel className="mt-8 px-6 py-14 text-center">
          <p className="text-sm text-cream-muted">No drafts yet.</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-cream-faint">
            Drafts you generate with Counsellum&apos;s AI are recorded here — the
            last 20, searchable by type, matter or instruction.
          </p>
        </Panel>
      ) : (
        <div className="mt-8">
          <DraftHistory sessions={sessions} />
        </div>
      )}
    </div>
  );
}
