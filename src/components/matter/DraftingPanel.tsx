"use client";

import { useEffect, useRef, useState } from "react";
import { Hairline, Panel } from "@/components/ui";
import { DraftDocumentView } from "@/components/matter/DraftDocumentView";
import type { Client, Deadline, Matter } from "@/data";
import {
  generateDraft,
  TEMPLATES,
  type DraftDocument,
  type TemplateId,
} from "@/lib/drafting";
import { generateDraftLive, isLiveDraftingEnabled } from "@/lib/draftingLive";
import { saveDraftToMatterAction } from "@/data/actions";
import {
  TONES,
  type DraftFormat,
  type DraftRequest,
  type Tone,
} from "@/lib/draftSchema";
import { exportWord, printPdf } from "@/lib/exportDoc";
import { formatLong } from "@/lib/format";
import { cn } from "@/lib/cn";

type Status = "select" | "generating" | "ready";
type PanelMode = "new" | "improve";

const STAGES = [
  { label: "Reading the matter file", ms: 2400 },
  { label: "Pulling parties and key dates", ms: 2800 },
  { label: "Drafting in the firm's house style", ms: 4200 },
  { label: "Formatting and proofing the document", ms: 2200 },
];

const IMPROVE_ACTIONS: { label: string; instruction: string }[] = [
  { label: "Tighten", instruction: "Tighten the text: cut redundancy and make it crisp, without losing meaning." },
  { label: "Shorten", instruction: "Shorten the text substantially while keeping the key points." },
  { label: "Plain English", instruction: "Rewrite in plain English — clear and jargon-free, still professional." },
  { label: "More assertive", instruction: "Make the tone firmer and more assertive, while remaining professional and accurate." },
  { label: "Check CPR language", instruction: "Review and correct any Civil Procedure Rules terminology and references; flag anything doubtful with a bracketed note." },
];

const REFINE_CHIPS = [
  "Make it shorter",
  "Plain English",
  "More formal",
  "Soften the tone",
];

export function DraftingPanel({
  matter,
  client,
  deadlines,
}: {
  matter: Matter;
  client: Client;
  deadlines: Deadline[];
}) {
  const live = isLiveDraftingEnabled();

  const [status, setStatus] = useState<Status>("select");
  const [panelMode, setPanelMode] = useState<PanelMode>("new");
  const [template, setTemplate] = useState<TemplateId>("lba");
  const [tone, setTone] = useState<Tone>("Formal");
  const [format, setFormat] = useState<DraftFormat>("letter");
  const [freeText, setFreeText] = useState("");
  const [sourceText, setSourceText] = useState("");
  const [improveInstruction, setImproveInstruction] = useState("");
  const [refineInstruction, setRefineInstruction] = useState("");
  const [stage, setStage] = useState(0);
  const [genLabel, setGenLabel] = useState("document");
  const [doc, setDoc] = useState<DraftDocument | null>(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const runId = useRef(0);
  const liveSettled = useRef(false);
  const liveDoc = useRef<DraftDocument | null>(null);
  const revealPending = useRef(false);
  const revealed = useRef(false);
  const hasFallback = useRef(true);
  const returnTo = useRef<Status>("select");

  function base() {
    return {
      tone,
      format,
      matterId: matter.id,
      matter: {
        name: matter.name,
        area: matter.area,
        party: matter.party,
        ref: matter.ref,
        clientName: client.name,
        summary: matter.summary,
        openedDate: matter.openedDate,
      },
      keyDates: deadlines.map((d) => ({
        title: d.title,
        dueDate: d.dueDate,
        cprRule: d.cprRule,
      })),
    } satisfies Partial<DraftRequest>;
  }

  useEffect(() => {
    if (live && matter.flagship) {
      void generateDraftLive({
        mode: "new",
        templateId: "lba",
        tone: "Formal",
        format: "letter",
        matterId: matter.id,
        matter: {
          name: matter.name,
          area: matter.area,
          party: matter.party,
          ref: matter.ref,
          clientName: client.name,
          summary: matter.summary,
          openedDate: matter.openedDate,
        },
        keyDates: deadlines.map((d) => ({
          title: d.title,
          dueDate: d.dueDate,
          cprRule: d.cprRule,
        })),
      });
    }
    return () => timers.current.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function reveal(id: number) {
    if (id !== runId.current || revealed.current) return;
    revealed.current = true;
    if (liveDoc.current) {
      setDoc(liveDoc.current);
      setStatus("ready");
      return;
    }
    if (hasFallback.current) {
      setStatus("ready"); // deterministic draft already in state
      return;
    }
    // live-only request (improve / refine) that failed — keep prior view
    setError("Couldn't reach the model. Please try again.");
    setStatus(returnTo.current);
  }

  function finishGenerating(id: number) {
    if (id !== runId.current) return;
    if (liveSettled.current) reveal(id);
    else revealPending.current = true;
  }

  function scheduleStages(id: number) {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    let elapsed = 0;
    STAGES.forEach((s, i) => {
      elapsed += s.ms;
      timers.current.push(
        setTimeout(() => {
          if (id !== runId.current) return;
          if (i < STAGES.length - 1) setStage(i + 1);
          else finishGenerating(id);
        }, elapsed),
      );
    });
  }

  function runGeneration(
    payload: DraftRequest,
    fallbackDoc: DraftDocument | null,
    label: string,
    from: Status,
  ) {
    const id = ++runId.current;
    setError(null);
    setGenLabel(label);
    if (fallbackDoc) setDoc(fallbackDoc);
    setSaved(false);
    setStage(0);
    setStatus("generating");

    liveDoc.current = null;
    revealed.current = false;
    revealPending.current = false;
    hasFallback.current = !!fallbackDoc;
    returnTo.current = from;
    liveSettled.current = !live;

    if (live) {
      void generateDraftLive(payload).then((d) => {
        if (id !== runId.current) return;
        liveDoc.current = d;
        liveSettled.current = true;
        if (revealPending.current) reveal(id);
      });
    }
    scheduleStages(id);
  }

  function startNew() {
    const meta = TEMPLATES.find((t) => t.id === template)!;
    runGeneration(
      { mode: "new", templateId: template, freeText: freeText.trim() || undefined, ...base() },
      generateDraft(template, matter, client),
      meta.name.toLowerCase(),
      "select",
    );
  }

  function startImprove() {
    if (!sourceText.trim()) return;
    runGeneration(
      {
        mode: "improve",
        sourceText,
        instruction: improveInstruction.trim() || undefined,
        ...base(),
      },
      null,
      "improved document",
      "select",
    );
  }

  function startRefine(instruction: string) {
    if (!doc || !instruction.trim()) return;
    setRefineInstruction("");
    runGeneration(
      { mode: "refine", instruction, priorDraft: doc, ...base() },
      null,
      "revision",
      "ready",
    );
  }

  function reset() {
    runId.current++;
    timers.current.forEach(clearTimeout);
    liveDoc.current = null;
    liveSettled.current = false;
    revealPending.current = false;
    revealed.current = false;
    setStatus("select");
    setDoc(null);
    setSaved(false);
    setError(null);
  }

  if (status === "generating") {
    return <Generating stage={stage} label={genLabel} />;
  }

  if (status === "ready" && doc) {
    return (
      <div>
        <Toolbar
          doc={doc}
          saved={saved}
          onSave={async () => {
            if (doc) {
              await saveDraftToMatterAction(matter.id, doc);
              setSaved(true);
            }
          }}
          onNew={reset}
        />
        <div className="mt-6 rounded-md border border-ink-line bg-ink-raised/40 p-8">
          <DraftDocumentView doc={doc} />
        </div>
        {error && <ErrorBar message={error} />}
        {live && (
          <RefinePanel
            value={refineInstruction}
            onChange={setRefineInstruction}
            onRefine={startRefine}
          />
        )}
        <DisclaimerBar />
      </div>
    );
  }

  // status === "select"
  const selectedMeta = TEMPLATES.find((t) => t.id === template)!;
  return (
    <div className="grid grid-cols-3 gap-8">
      <Panel className="col-span-1 h-fit p-6">
        <span className="label-eyebrow text-gold/80">Loaded from the matter</span>
        <dl className="mt-4 space-y-3 text-sm">
          <Fact k="Client" v={client.name} />
          <Fact k="Other party" v={matter.party} />
          <Fact k="Practice area" v={matter.area} />
          <Fact k="File reference" v={matter.ref} />
        </dl>
        <Hairline className="my-4" />
        <span className="label-eyebrow text-cream-faint">Key dates</span>
        <ul className="mt-3 space-y-2.5">
          {deadlines.map((d) => (
            <li key={d.id} className="text-sm">
              <p className="text-cream-text">{formatLong(d.dueDate)}</p>
              <p className="text-xs text-cream-faint">{d.title}</p>
            </li>
          ))}
        </ul>
      </Panel>

      <div className="col-span-2">
        {/* Mode + format toggles — only with live AI */}
        {live && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <Segmented
              options={[
                ["new", "New draft"],
                ["improve", "Improve text"],
              ]}
              value={panelMode}
              onChange={(v) => setPanelMode(v as PanelMode)}
            />
            <Segmented
              options={[
                ["letter", "Letter"],
                ["email", "Email"],
              ]}
              value={format}
              onChange={(v) => setFormat(v as DraftFormat)}
            />
          </div>
        )}

        {error && <ErrorBar message={error} />}

        {panelMode === "improve" && live ? (
          <>
            <h3 className="font-serif text-2xl text-cream-text">Improve existing text</h3>
            <p className="mt-2 text-cream-muted">
              Paste a draft and Counsellum will tighten it, rewrite it in plain
              English, or correct the CPR language.
            </p>
            <textarea
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              rows={8}
              placeholder="Paste the text you'd like to improve…"
              className="mt-5 w-full resize-y rounded-md border border-ink-line bg-ink-panel px-4 py-3 text-sm leading-relaxed text-cream-text placeholder:text-cream-faint focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold/60"
            />
            <div className="mt-4 flex flex-wrap gap-2">
              {IMPROVE_ACTIONS.map((a) => (
                <button
                  key={a.label}
                  onClick={() => setImproveInstruction(a.instruction)}
                  className={cn(
                    "rounded-xs border px-3 py-1.5 text-xs transition-colors",
                    improveInstruction === a.instruction
                      ? "border-gold/60 bg-ink-raised text-cream-text"
                      : "border-ink-line bg-ink-panel text-cream-muted hover:border-cream-text/25",
                  )}
                >
                  {a.label}
                </button>
              ))}
            </div>
            <textarea
              value={improveInstruction}
              onChange={(e) => setImproveInstruction(e.target.value)}
              rows={2}
              placeholder="Or describe how to improve it…"
              className="mt-3 w-full resize-none rounded-md border border-ink-line bg-ink-panel px-4 py-2.5 text-sm leading-relaxed text-cream-text placeholder:text-cream-faint focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold/60"
            />
            <div className="mt-6 flex items-center gap-4">
              <button
                onClick={startImprove}
                disabled={!sourceText.trim()}
                className="inline-flex h-11 items-center gap-2 rounded-xs bg-gold px-6 text-sm font-medium text-ink transition-colors hover:bg-gold-deep disabled:opacity-45 disabled:pointer-events-none"
              >
                <DraftIcon className="size-4" />
                Improve text
              </button>
            </div>
          </>
        ) : (
          <>
            <h3 className="font-serif text-2xl text-cream-text">
              Draft a {format === "email" ? "email" : "document"} for {matter.name}
            </h3>
            <p className="mt-2 text-cream-muted">
              The parties and key dates are already in place. Choose a template
              {live ? " and, if you wish, say exactly what you need." : "."}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3">
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTemplate(t.id)}
                  className={cn(
                    "rounded-md border p-4 text-left transition-colors",
                    template === t.id
                      ? "border-gold/60 bg-ink-raised"
                      : "border-ink-line bg-ink-panel hover:border-cream-text/25",
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-cream-text">{t.name}</span>
                    <span
                      className={cn(
                        "size-3.5 rounded-full border",
                        template === t.id ? "border-gold bg-gold" : "border-cream-faint",
                      )}
                    />
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-cream-faint">
                    {t.blurb}
                  </p>
                </button>
              ))}
            </div>

            {live && (
              <div className="mt-6 space-y-5">
                <div>
                  <span className="label-eyebrow text-gold/80">
                    What would you like to draft?
                  </span>
                  <textarea
                    value={freeText}
                    onChange={(e) => setFreeText(e.target.value)}
                    rows={3}
                    placeholder="e.g. A firm letter before action pressing for a substantive response within 14 days, reserving the right to issue."
                    className="mt-2 w-full resize-none rounded-md border border-ink-line bg-ink-panel px-4 py-3 text-sm leading-relaxed text-cream-text placeholder:text-cream-faint focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold/60"
                  />
                </div>
                <div>
                  <span className="label-eyebrow text-cream-faint">Tone</span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {TONES.map((t) => (
                      <button
                        key={t}
                        onClick={() => setTone(t)}
                        className={cn(
                          "rounded-xs border px-3 py-1.5 text-xs transition-colors",
                          tone === t
                            ? "border-gold/60 bg-ink-raised text-cream-text"
                            : "border-ink-line bg-ink-panel text-cream-muted hover:border-cream-text/25",
                        )}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="mt-6 flex items-center gap-4">
              <button
                onClick={startNew}
                className="inline-flex h-11 items-center gap-2 rounded-xs bg-gold px-6 text-sm font-medium text-ink transition-colors hover:bg-gold-deep"
              >
                <DraftIcon className="size-4" />
                Draft {format === "email" ? "email" : selectedMeta.name.toLowerCase()}
              </button>
              <span className="text-xs text-cream-faint">
                Counsellum produces a formatted document, ready to export.
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Segmented({
  options,
  value,
  onChange,
}: {
  options: [string, string][];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="inline-flex rounded-xs border border-ink-line bg-ink-panel p-0.5">
      {options.map(([val, label]) => (
        <button
          key={val}
          onClick={() => onChange(val)}
          className={cn(
            "rounded-xs px-3 py-1.5 text-xs transition-colors",
            value === val
              ? "bg-ink-raised text-cream-text"
              : "text-cream-muted hover:text-cream-text",
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function RefinePanel({
  value,
  onChange,
  onRefine,
}: {
  value: string;
  onChange: (v: string) => void;
  onRefine: (instruction: string) => void;
}) {
  return (
    <Panel className="mt-4 p-5">
      <span className="label-eyebrow text-gold/80">Refine this draft</span>
      <div className="mt-3 flex flex-wrap gap-2">
        {REFINE_CHIPS.map((c) => (
          <button
            key={c}
            onClick={() => onRefine(c)}
            className="rounded-xs border border-ink-line bg-ink-panel px-3 py-1.5 text-xs text-cream-muted transition-colors hover:border-gold/60 hover:text-cream-text"
          >
            {c}
          </button>
        ))}
      </div>
      <div className="mt-3 flex gap-3">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && value.trim()) onRefine(value);
          }}
          placeholder="Ask for a change — e.g. “add a without-prejudice marking”…"
          className="h-10 flex-1 rounded-sm border border-ink-line bg-ink-panel px-3 text-sm text-cream-text placeholder:text-cream-faint focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold/60"
        />
        <button
          onClick={() => value.trim() && onRefine(value)}
          className="inline-flex h-10 items-center rounded-xs bg-gold px-5 text-sm font-medium text-ink transition-colors hover:bg-gold-deep"
        >
          Refine
        </button>
      </div>
    </Panel>
  );
}

function Generating({ stage, label }: { stage: number; label: string }) {
  const pct = Math.round(((stage + 1) / STAGES.length) * 100);
  return (
    <Panel className="p-10">
      <span className="label-eyebrow text-gold/80">Drafting</span>
      <h3 className="mt-3 font-serif text-2xl text-cream-text">
        Preparing your {label}…
      </h3>

      <div className="mt-8 h-1 w-full overflow-hidden rounded-full bg-ink-line">
        <div
          className="h-full rounded-full bg-gold transition-all duration-700 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>

      <ul className="mt-8 space-y-3">
        {STAGES.map((s, i) => {
          const done = i < stage;
          const active = i === stage;
          return (
            <li key={s.label} className="flex items-center gap-3">
              <span
                className={cn(
                  "flex size-5 items-center justify-center rounded-full border text-[0.625rem]",
                  done && "border-verified/50 bg-verified/15 text-verified",
                  active && "border-gold bg-gold/15 text-gold",
                  !done && !active && "border-ink-line text-cream-faint",
                )}
              >
                {done ? "✓" : active ? <Spinner /> : i + 1}
              </span>
              <span
                className={cn(
                  "text-sm",
                  done && "text-cream-muted",
                  active && "text-cream-text",
                  !done && !active && "text-cream-faint",
                )}
              >
                {s.label}
              </span>
            </li>
          );
        })}
      </ul>

      <Hairline className="my-7" />
      <p className="text-xs leading-relaxed text-cream-faint">
        Counsellum drafts are a starting point and do not constitute legal advice.
        A qualified solicitor must review every output before it is sent.
      </p>
    </Panel>
  );
}

function Toolbar({
  doc,
  saved,
  onSave,
  onNew,
}: {
  doc: DraftDocument;
  saved: boolean;
  onSave: () => void;
  onNew: () => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <button onClick={onNew} className="text-sm text-cream-muted transition-colors hover:text-gold-soft">
        ← New draft
      </button>
      <span className="ml-auto" />
      <ToolButton onClick={() => exportWord(doc)} icon={<WordIcon />}>
        Export to Word
      </ToolButton>
      <ToolButton onClick={() => printPdf(doc)} icon={<PdfIcon />}>
        Export to PDF
      </ToolButton>
      {saved ? (
        <span className="inline-flex h-9 items-center gap-2 rounded-xs border border-verified/45 bg-verified/10 px-4 text-sm text-verified">
          <CheckIcon /> Saved to matter
        </span>
      ) : (
        <button
          onClick={onSave}
          className="inline-flex h-9 items-center gap-2 rounded-xs bg-gold px-4 text-sm font-medium text-ink transition-colors hover:bg-gold-deep"
        >
          <SaveIcon /> Save to matter
        </button>
      )}
    </div>
  );
}

function ToolButton({
  onClick,
  icon,
  children,
}: {
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className="inline-flex h-9 items-center gap-2 rounded-xs border border-cream-text/25 px-4 text-sm text-cream-text transition-colors hover:border-gold/60 hover:text-gold-soft"
    >
      {icon}
      {children}
    </button>
  );
}

function Fact({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-cream-faint">{k}</dt>
      <dd className="text-right text-cream-text">{v}</dd>
    </div>
  );
}

function ErrorBar({ message }: { message: string }) {
  return (
    <p className="mt-4 rounded-xs border border-urgent/40 bg-urgent/10 px-4 py-3 text-sm text-urgent">
      {message}
    </p>
  );
}

function DisclaimerBar() {
  return (
    <p className="mt-4 rounded-xs border border-ink-line bg-ink px-4 py-3 text-xs leading-relaxed text-cream-faint">
      <span className="text-cream-muted">Not legal advice.</span> This draft was
      produced by Counsellum and must be reviewed by a qualified solicitor before
      it is sent or relied upon. This notice cannot be removed from exported
      documents.
    </p>
  );
}

/* — icons — */
function Spinner() {
  return (
    <span className="block size-2.5 animate-spin rounded-full border border-gold border-t-transparent" />
  );
}
function DraftIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M4 20h16" strokeOpacity="0.55" />
      <path d="M14.5 4.5l4 4L8 19l-4.5.5L4 15z" />
    </svg>
  );
}
function WordIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" className="size-4" aria-hidden>
      <path d="M6 3.5h7l5 5V20a.5.5 0 0 1-.5.5h-11A.5.5 0 0 1 6 20z" />
      <path d="M13 3.5v5h5" />
      <path d="m9 11 1.2 4 1.3-3 1.3 3 1.2-4" />
    </svg>
  );
}
function PdfIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" className="size-4" aria-hidden>
      <path d="M6 3.5h7l5 5V20a.5.5 0 0 1-.5.5h-11A.5.5 0 0 1 6 20z" />
      <path d="M13 3.5v5h5" />
      <path d="M8.5 15.5h7M8.5 12.5h4" strokeOpacity="0.6" />
    </svg>
  );
}
function SaveIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" className="size-4" aria-hidden>
      <path d="M5 4.5h11l3 3V19a.5.5 0 0 1-.5.5h-13A.5.5 0 0 1 5 19z" />
      <path d="M8 4.5v4h6v-4M8 19v-5h8v5" />
    </svg>
  );
}
function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="size-3.5" aria-hidden>
      <path d="M3 8.5 6.5 12 13 4.5" />
    </svg>
  );
}
