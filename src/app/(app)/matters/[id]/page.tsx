import Link from "next/link";
import { notFound } from "next/navigation";
import { Pill } from "@/components/ui";
import { MatterTabs } from "@/components/matter/MatterTabs";
import { MatterStatusControl } from "@/components/matter/MatterStatusControl";
import {
  getActivity,
  getClient,
  getDeadlinesForMatter,
  getDocumentsForMatter,
  getMatter,
  getNotesForMatter,
  getTimeline,
} from "@/data/db";
import { getCprStatus } from "@/lib/cpr";
import { formatLong, formatShort } from "@/lib/format";

type TabKey =
  | "overview"
  | "documents"
  | "drafting"
  | "deadlines"
  | "notes"
  | "activity";
const validTabs: TabKey[] = [
  "overview",
  "documents",
  "drafting",
  "deadlines",
  "notes",
  "activity",
];

export default async function MatterPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { id } = await params;
  const { tab } = await searchParams;
  const matter = await getMatter(id);
  if (!matter) notFound();

  const [clientRow, timeline, deadlines, documents, activity, notes, cpr] =
    await Promise.all([
      getClient(matter.clientId),
      getTimeline(matter.id),
      getDeadlinesForMatter(matter.id),
      getDocumentsForMatter(matter.id),
      getActivity(matter.id),
      getNotesForMatter(matter.id),
      getCprStatus(),
    ]);
  // Tolerate a matter whose client is missing rather than 404 the whole page.
  const client = clientRow ?? {
    id: "",
    name: "—",
    type: "Individual" as const,
    email: "",
    phone: "",
    since: matter.openedDate,
  };
  const clientName = client.name;
  const initialTab: TabKey =
    tab && validTabs.includes(tab as TabKey) ? (tab as TabKey) : "overview";

  return (
    <div className="mx-auto max-w-6xl px-10 py-10">
      {/* Breadcrumb */}
      <Link
        href="/matters"
        className="text-sm text-cream-faint transition-colors hover:text-cream-muted"
      >
        ← Matters
      </Link>

      {/* Header */}
      <div className="mt-5 flex items-start justify-between gap-6">
        <div>
          <h1 className="font-serif text-4xl tracking-tight text-cream-text">
            {matter.name}
          </h1>
          <p className="mt-2.5 text-sm text-cream-muted">
            {matter.area}
            <Dot />
            {matter.status}
            <Dot />
            {clientName}
            <Dot />
            opened {formatLong(matter.openedDate)}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <Pill tone="gold">{matter.ref}</Pill>
          <MatterStatusControl matterId={matter.id} status={matter.status} />
        </div>
      </div>

      {/* Timeline strip */}
      {timeline.length > 0 && (
        <div className="mt-8 rounded-md border border-ink-line bg-ink-panel px-7 py-6">
          <span className="label-eyebrow text-cream-faint">Timeline</span>
          <div className="relative mt-6 flex justify-between">
            {/* baseline */}
            <span className="absolute inset-x-1 top-[5px] h-px bg-ink-line" />
            {timeline.map((e) => {
              const isDeadline = e.kind === "deadline";
              return (
                <div
                  key={e.id}
                  className="relative flex w-32 flex-col items-center text-center"
                >
                  <span
                    className={
                      isDeadline
                        ? "size-2.5 rounded-full bg-gold ring-4 ring-gold/15"
                        : "size-2.5 rounded-full bg-cream-faint"
                    }
                  />
                  <span className="mt-3 font-mono text-[0.6875rem] text-cream-faint">
                    {formatShort(e.date)}
                  </span>
                  <span
                    className={
                      "mt-1 text-xs leading-snug " +
                      (isDeadline ? "text-gold-soft" : "text-cream-muted")
                    }
                  >
                    {e.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="mt-10">
        <MatterTabs
          initialTab={initialTab}
          matter={matter}
          client={client}
          deadlines={deadlines}
          documents={documents}
          activity={activity}
          notes={notes}
          cprStatus={cpr}
        />
      </div>
    </div>
  );
}

function Dot() {
  return <span className="mx-2 text-cream-faint">·</span>;
}
