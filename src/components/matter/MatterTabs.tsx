"use client";

import { useState } from "react";
import { AccuracyBadge, Panel, Pill } from "@/components/ui";
import { DraftingPanel } from "@/components/matter/DraftingPanel";
import type {
  ActivityEntry,
  Client,
  Deadline,
  DocumentItem,
  Matter,
  MatterNote,
} from "@/data";
import type { CprStatus } from "@/lib/cpr";
import { dueLabel, formatLong, formatShort, formatTime } from "@/lib/format";
import { cn } from "@/lib/cn";
import {
  createDeadlineAction,
  createDocumentAction,
  createNoteAction,
  generateDeadlinesAction,
} from "@/data/actions";
import { CPR_TRIGGERS } from "@/lib/cprCalculator";

type TabKey =
  | "overview"
  | "documents"
  | "drafting"
  | "deadlines"
  | "notes"
  | "activity";

const tabs: { key: TabKey; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "documents", label: "Documents" },
  { key: "drafting", label: "AI Drafting" },
  { key: "deadlines", label: "Deadlines" },
  { key: "notes", label: "Notes" },
  { key: "activity", label: "Activity log" },
];

export function MatterTabs({
  initialTab,
  matter,
  client,
  deadlines,
  documents,
  activity,
  notes,
  cprStatus,
}: {
  initialTab: TabKey;
  matter: Matter;
  client: Client;
  deadlines: Deadline[];
  documents: DocumentItem[];
  activity: ActivityEntry[];
  notes: MatterNote[];
  cprStatus: CprStatus;
}) {
  const [active, setActive] = useState<TabKey>(initialTab);

  return (
    <div>
      {/* Tab bar */}
      <div className="flex gap-8 border-b border-ink-line">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setActive(t.key)}
            className={cn(
              "relative -mb-px cursor-pointer pb-3 pt-1 text-sm font-medium transition-colors",
              active === t.key
                ? "text-cream-text"
                : "text-cream-faint hover:text-cream-muted",
            )}
          >
            {t.label}
            {active === t.key && (
              <span className="absolute inset-x-0 bottom-0 h-px bg-gold" />
            )}
          </button>
        ))}
      </div>

      <div className="py-8">
        {active === "overview" && (
          <Overview matter={matter} clientName={client.name} activity={activity} />
        )}
        {active === "documents" && (
          <Documents documents={documents} matterId={matter.id} />
        )}
        {active === "drafting" && (
          <DraftingPanel matter={matter} client={client} deadlines={deadlines} />
        )}
        {active === "deadlines" && (
          <Deadlines
            deadlines={deadlines}
            matterId={matter.id}
            cprStatus={cprStatus}
          />
        )}
        {active === "notes" && <Notes notes={notes} matterId={matter.id} />}
        {active === "activity" && <ActivityLog activity={activity} />}
      </div>
    </div>
  );
}

function Overview({
  matter,
  clientName,
  activity,
}: {
  matter: Matter;
  clientName: string;
  activity: ActivityEntry[];
}) {
  const facts = [
    ["Client", clientName],
    ["Other party", matter.party],
    ["Practice area", matter.area],
    ["File reference", matter.ref],
    ["Opened", formatLong(matter.openedDate)],
    ["Status", matter.status],
  ];
  const recent = activity.slice(0, 4);
  return (
    <div className="grid grid-cols-3 gap-8">
      <div className="col-span-2 space-y-8">
        <Panel className="p-6">
          <h3 className="font-serif text-xl text-cream-text">Summary</h3>
          <p className="mt-3 leading-relaxed text-cream-muted">{matter.summary}</p>
        </Panel>
        <div>
          <h3 className="font-serif text-xl text-cream-text">Recent activity</h3>
          <Panel className="mt-3 divide-y divide-ink-line">
            {recent.map((a) => (
              <div key={a.id} className="flex gap-4 px-5 py-3.5">
                <span className="w-28 shrink-0 font-mono text-xs text-cream-faint">
                  {formatShort(a.timestamp)} · {formatTime(a.timestamp)}
                </span>
                <span className="text-sm text-cream-muted">
                  <span className="text-cream-text">{a.actor}</span> {a.action}
                </span>
              </div>
            ))}
          </Panel>
          <p className="mt-2.5 text-xs text-cream-faint">
            The full, timestamped record is in the Activity log tab.
          </p>
        </div>
      </div>
      <Panel className="h-fit p-6">
        <span className="label-eyebrow text-cream-faint">Details</span>
        <dl className="mt-4 space-y-3.5">
          {facts.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 text-sm">
              <dt className="text-cream-faint">{k}</dt>
              <dd className="text-right text-cream-text">{v}</dd>
            </div>
          ))}
        </dl>
      </Panel>
    </div>
  );
}

function Documents({
  documents,
  matterId,
}: {
  documents: DocumentItem[];
  matterId: string;
}) {
  const [uploading, setUploading] = useState(false);
  const fieldCls =
    "h-9 w-full rounded-sm border border-ink-line bg-ink px-3 text-sm text-cream-text focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold/60";
  const folders = [
    "Correspondence",
    "Court Documents",
    "Evidence",
    "Contracts",
    "Notes",
    "Miscellaneous",
  ];
  const types = ["Letter", "Pleading", "Note", "Contract", "Evidence", "Order"];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-cream-muted">Files filed to this matter.</p>
        <button
          onClick={() => setUploading((v) => !v)}
          className="inline-flex h-9 items-center rounded-xs border border-cream-text/25 px-3 text-sm text-cream-text transition-colors hover:border-gold/60"
        >
          {uploading ? "Cancel" : "+ Upload document"}
        </button>
      </div>

      {uploading && (
        <Panel key={documents.length} className="p-5">
          <form action={createDocumentAction} className="space-y-3">
            <input type="hidden" name="matterId" value={matterId} />
            <input
              type="file"
              name="file"
              required
              className="block w-full text-sm text-cream-muted file:mr-3 file:rounded-xs file:border-0 file:bg-gold file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-ink hover:file:bg-gold-deep"
            />
            <div className="grid grid-cols-2 gap-3">
              <select name="folder" defaultValue="Correspondence" className={fieldCls}>
                {folders.map((f) => (
                  <option key={f}>{f}</option>
                ))}
              </select>
              <select name="type" defaultValue="Letter" className={fieldCls}>
                {types.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex h-9 items-center rounded-xs bg-gold px-4 text-sm font-medium text-ink transition-colors hover:bg-gold-deep"
              >
                Upload
              </button>
            </div>
          </form>
        </Panel>
      )}

      {documents.length === 0 ? (
        <Panel className="px-5 py-8 text-center text-sm text-cream-faint">
          No documents yet.
        </Panel>
      ) : (
        <Panel className="divide-y divide-ink-line">
          {documents.map((d) => (
            <div key={d.id} className="flex items-center gap-4 px-5 py-4">
              <DocIcon className="size-5 text-cream-faint" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-cream-text">{d.name}</p>
                <p className="mt-0.5 text-xs text-cream-faint">
                  {d.folder} · {formatLong(d.updatedDate)} · {d.sizeKb} KB
                </p>
              </div>
              {d.aiFiled && <Pill tone="gold">AI-filed</Pill>}
              <Pill tone="neutral">{d.type}</Pill>
              {d.storagePath && (
                <div className="flex items-center gap-3">
                  {isPreviewable(d.name) && (
                    <a
                      href={`/api/documents/${d.id}?inline=1`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm text-cream-muted transition-colors hover:text-gold-soft"
                    >
                      Preview
                    </a>
                  )}
                  <a
                    href={`/api/documents/${d.id}`}
                    className="text-sm text-cream-muted transition-colors hover:text-gold-soft"
                  >
                    Download
                  </a>
                </div>
              )}
            </div>
          ))}
        </Panel>
      )}
    </div>
  );
}

function Deadlines({
  deadlines,
  matterId,
  cprStatus,
}: {
  deadlines: Deadline[];
  matterId: string;
  cprStatus: CprStatus;
}) {
  const [adding, setAdding] = useState(false);
  const [calc, setCalc] = useState(false);
  const fieldCls =
    "h-9 w-full rounded-sm border border-ink-line bg-ink px-3 text-sm text-cream-text placeholder:text-cream-faint focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold/60";
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-cream-muted">
          Every date below shows the rule that produced it.
        </p>
        <div className="flex shrink-0 items-center gap-3">
          <AccuracyBadge status={cprStatus} />
          <button
            onClick={() => setCalc((v) => !v)}
            className="inline-flex h-9 items-center rounded-xs border border-gold/50 px-3 text-sm text-gold-soft transition-colors hover:border-gold"
          >
            {calc ? "Cancel" : "Calculate dates"}
          </button>
          <button
            onClick={() => setAdding((v) => !v)}
            className="inline-flex h-9 items-center rounded-xs border border-cream-text/25 px-3 text-sm text-cream-text transition-colors hover:border-gold/60"
          >
            {adding ? "Cancel" : "+ Add deadline"}
          </button>
        </div>
      </div>

      {adding && (
        <Panel key={deadlines.length} className="p-5">
          <form action={createDeadlineAction} className="space-y-3">
            <input type="hidden" name="matterId" value={matterId} />
            <div className="grid grid-cols-[1fr_11rem] gap-3">
              <input name="title" required placeholder="Deadline (e.g. File ET1 claim)" className={fieldCls} />
              <input name="dueDate" type="date" required className={fieldCls} />
            </div>
            <input name="cprRule" placeholder="Rule reference (e.g. CPR 7.5 / ERA 1996 s.111)" className={fieldCls} />
            <input name="derivedFrom" placeholder="How this date is derived" className={fieldCls} />
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-cream-muted">
                <input type="checkbox" name="urgent" className="accent-gold" />
                Mark urgent
              </label>
              <button
                type="submit"
                className="inline-flex h-9 items-center rounded-xs bg-gold px-4 text-sm font-medium text-ink transition-colors hover:bg-gold-deep"
              >
                Save deadline
              </button>
            </div>
          </form>
        </Panel>
      )}

      {calc && (
        <Panel key={`calc-${deadlines.length}`} className="p-5">
          <form action={generateDeadlinesAction} className="space-y-3">
            <input type="hidden" name="matterId" value={matterId} />
            <p className="text-sm text-cream-muted">
              Enter a key date and Counsellum derives the dependent deadlines —
              each shows the rule that produced it.
            </p>
            <div className="grid grid-cols-[1fr_11rem] gap-3">
              <select name="triggerId" required defaultValue="" className={fieldCls}>
                <option value="" disabled>
                  Choose the key event…
                </option>
                {CPR_TRIGGERS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
              <input name="date" type="date" required className={fieldCls} />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex h-9 items-center rounded-xs bg-gold px-4 text-sm font-medium text-ink transition-colors hover:bg-gold-deep"
              >
                Generate deadlines
              </button>
            </div>
          </form>
        </Panel>
      )}

      {deadlines.length === 0 ? (
        <Panel className="px-5 py-8 text-center text-sm text-cream-faint">
          No deadlines yet.
        </Panel>
      ) : (
        <Panel className="divide-y divide-ink-line">
          {deadlines.map((d) => (
            <div key={d.id} className="px-5 py-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-medium text-cream-text">{d.title}</p>
                  <p className="mt-1.5 text-sm text-cream-muted">{d.derivedFrom}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2">
                  <span className="text-cream-text">{formatLong(d.dueDate)}</span>
                  <Pill tone={d.urgent ? "urgent" : "neutral"}>
                    {dueLabel(d.dueDate)}
                  </Pill>
                </div>
              </div>
              <p className="mt-2.5 font-mono text-xs text-gold/80">{d.cprRule}</p>
            </div>
          ))}
        </Panel>
      )}

      <p className="text-xs leading-relaxed text-cream-faint">
        Dates are checked live against legislation.gov.uk. Always verify against
        the current rules before filing or serving — not legal advice.
      </p>
    </div>
  );
}

function Notes({ notes, matterId }: { notes: MatterNote[]; matterId: string }) {
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const q = query.trim().toLowerCase();
  const filtered = q
    ? notes.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.body.toLowerCase().includes(q),
      )
    : notes;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-cream-muted">
          Chronological file notes — pinned notes stay at the top.
        </p>
        <div className="flex shrink-0 items-center gap-3">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes…"
            className="h-9 w-48 rounded-sm border border-ink-line bg-ink px-3 text-sm text-cream-text placeholder:text-cream-faint focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold/60"
          />
          <button
            onClick={() => setAdding((v) => !v)}
            className="inline-flex h-9 items-center rounded-xs border border-cream-text/25 px-3 text-sm text-cream-text transition-colors hover:border-gold/60"
          >
            {adding ? "Cancel" : "+ Add note"}
          </button>
        </div>
      </div>

      {adding && (
        <Panel key={notes.length} className="p-5">
          <form action={createNoteAction} className="space-y-3">
            <input type="hidden" name="matterId" value={matterId} />
            <input
              name="title"
              required
              placeholder="Note title"
              className="h-9 w-full rounded-sm border border-ink-line bg-ink px-3 text-sm text-cream-text placeholder:text-cream-faint focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold/60"
            />
            <textarea
              name="body"
              rows={4}
              placeholder="Write the note…"
              className="w-full resize-none rounded-sm border border-ink-line bg-ink px-3 py-2 text-sm leading-relaxed text-cream-text placeholder:text-cream-faint focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold/60"
            />
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-cream-muted">
                <input type="checkbox" name="pinned" className="accent-gold" />
                Pin to top
              </label>
              <button
                type="submit"
                className="inline-flex h-9 items-center rounded-xs bg-gold px-4 text-sm font-medium text-ink transition-colors hover:bg-gold-deep"
              >
                Save note
              </button>
            </div>
          </form>
        </Panel>
      )}

      {filtered.length === 0 ? (
        <Panel className="px-5 py-10 text-center text-sm text-cream-faint">
          {notes.length === 0
            ? "No notes on this matter yet."
            : `No notes match “${query}”.`}
        </Panel>
      ) : (
        <div className="space-y-3">
          {filtered.map((n) => (
            <Panel key={n.id} className="p-5">
              <div className="flex items-start justify-between gap-4">
                <h4 className="font-medium text-cream-text">{n.title}</h4>
                {n.pinned && (
                  <Pill tone="gold">
                    <PinIcon className="size-3" /> Pinned
                  </Pill>
                )}
              </div>
              <p className="mt-1 font-mono text-[0.6875rem] uppercase tracking-wider text-cream-faint">
                {n.author} · {formatLong(n.date)} · {formatTime(n.date)}
              </p>
              <p className="mt-3 whitespace-pre-line leading-relaxed text-cream-muted">
                {n.body}
              </p>
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}

function ActivityLog({ activity }: { activity: ActivityEntry[] }) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-cream-muted">
        A complete, timestamped record of every action on this matter.
      </p>
      {activity.length === 0 ? (
        <Panel className="px-5 py-10 text-center text-sm text-cream-faint">
          No activity recorded yet.
        </Panel>
      ) : (
        <Panel className="divide-y divide-ink-line">
          {activity.map((a) => (
            <div key={a.id} className="flex gap-4 px-5 py-3.5">
              <span className="w-32 shrink-0 font-mono text-xs text-cream-faint">
                {formatShort(a.timestamp)} · {formatTime(a.timestamp)}
              </span>
              <span className="text-sm text-cream-muted">
                <span className="text-cream-text">{a.actor}</span> {a.action}
              </span>
            </div>
          ))}
        </Panel>
      )}
    </div>
  );
}

function isPreviewable(name: string): boolean {
  return /\.(pdf|png|jpe?g|gif|webp|txt)$/i.test(name);
}

function DocIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M6 3.5h7l5 5V20a.5.5 0 0 1-.5.5h-11A.5.5 0 0 1 6 20z" />
      <path d="M13 3.5v5h5" />
    </svg>
  );
}

function PinIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M9 4h6l-1 5 3 3v2H7v-2l3-3z" />
      <path d="M12 14v6" strokeOpacity="0.6" />
    </svg>
  );
}
