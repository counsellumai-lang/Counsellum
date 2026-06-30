"use client";

import { useState } from "react";
import { Hairline, Panel, Pill, SectionLabel } from "@/components/ui";
import { cn } from "@/lib/cn";
import { isLiveDraftingEnabled } from "@/lib/draftingLive";
import { analyzeDocument } from "@/lib/analyzeLive";
import {
  ANALYZE_MODES,
  type AnalyzeMode,
  type ChronologyResult,
  type QaResult,
  type RedFlagResult,
  type Severity,
} from "@/lib/analyze";

type Status = "idle" | "running" | "done" | "error";

function tone(s: Severity): "urgent" | "gold" | "neutral" {
  return s === "high" ? "urgent" : s === "medium" ? "gold" : "neutral";
}

export default function AnalyzePage() {
  const live = isLiveDraftingEnabled();
  const [mode, setMode] = useState<AnalyzeMode>("qa");
  const [text, setText] = useState("");
  const [question, setQuestion] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<
    QaResult | RedFlagResult | ChronologyResult | null
  >(null);

  async function run() {
    if (!text.trim()) return;
    setStatus("running");
    setResult(null);
    const r = await analyzeDocument({
      mode,
      documentText: text,
      question: question.trim() || undefined,
    });
    if (r) {
      setResult(r);
      setStatus("done");
    } else {
      setStatus("error");
    }
  }

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setText(String(reader.result ?? ""));
    reader.readAsText(file);
  }

  const active = ANALYZE_MODES.find((m) => m.id === mode)!;

  return (
    <div className="mx-auto max-w-4xl px-10 py-12">
      <SectionLabel>Document AI</SectionLabel>
      <h1 className="mt-3 font-serif text-5xl tracking-tight text-cream-text">
        Analyse a document
      </h1>
      <p className="mt-3 max-w-xl text-cream-muted">
        Paste a contract, letter or statement and Counsellum will answer
        questions on it, flag risks, or build a chronology — grounded only in the
        text you provide.
      </p>

      {!live && (
        <p className="mt-6 rounded-xs border border-gold/40 bg-gold/10 px-4 py-3 text-sm text-gold-soft">
          Document AI activates when live AI is switched on. Add your Anthropic
          key and set <code className="font-mono text-xs">NEXT_PUBLIC_LIVE_DRAFTING=1</code>.
        </p>
      )}

      {/* Mode tabs */}
      <div className="mt-7 grid grid-cols-3 gap-3">
        {ANALYZE_MODES.map((m) => (
          <button
            key={m.id}
            onClick={() => {
              setMode(m.id);
              setResult(null);
              setStatus("idle");
            }}
            className={cn(
              "rounded-md border p-4 text-left transition-colors",
              mode === m.id
                ? "border-gold/60 bg-ink-raised"
                : "border-ink-line bg-ink-panel hover:border-cream-text/25",
            )}
          >
            <span className="font-medium text-cream-text">{m.label}</span>
            <p className="mt-1.5 text-xs leading-relaxed text-cream-faint">
              {m.blurb}
            </p>
          </button>
        ))}
      </div>

      {mode === "qa" && (
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="What would you like to know? e.g. “What is the notice period and who can terminate?”"
          className="mt-5 h-11 w-full rounded-sm border border-ink-line bg-ink-panel px-4 text-sm text-cream-text placeholder:text-cream-faint focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold/60"
        />
      )}

      <div className="mt-5 flex items-center justify-between">
        <span className="label-eyebrow text-cream-faint">Document text</span>
        <label className="cursor-pointer text-xs text-cream-muted transition-colors hover:text-gold-soft">
          Upload a .txt file
          <input type="file" accept=".txt,text/plain" onChange={onFile} className="hidden" />
        </label>
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={12}
        placeholder="Paste the document text here…"
        className="mt-2 w-full resize-y rounded-md border border-ink-line bg-ink-panel px-4 py-3 text-sm leading-relaxed text-cream-text placeholder:text-cream-faint focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold/60"
      />

      <div className="mt-5 flex items-center gap-4">
        <button
          onClick={run}
          disabled={!live || !text.trim() || status === "running"}
          className="inline-flex h-11 items-center gap-2 rounded-xs bg-gold px-6 text-sm font-medium text-ink transition-colors hover:bg-gold-deep disabled:pointer-events-none disabled:opacity-45"
        >
          {status === "running" ? "Analysing…" : active.label}
        </button>
        <span className="text-xs text-cream-faint">
          Analysis is not saved and is not legal advice.
        </span>
      </div>

      {status === "running" && (
        <Panel className="mt-8 flex items-center gap-3 p-6">
          <span className="block size-3.5 animate-spin rounded-full border border-gold border-t-transparent" />
          <span className="text-sm text-cream-muted">
            Reading the document and {active.label.toLowerCase()}…
          </span>
        </Panel>
      )}

      {status === "error" && (
        <p className="mt-8 rounded-xs border border-urgent/40 bg-urgent/10 px-4 py-3 text-sm text-urgent">
          Couldn&apos;t analyse the document. Check that live AI is on and try
          again.
        </p>
      )}

      {status === "done" && result && (
        <div className="mt-8">
          {mode === "qa" && <QaView r={result as QaResult} />}
          {mode === "redflag" && <RedFlagView r={result as RedFlagResult} />}
          {mode === "chronology" && (
            <ChronologyView r={result as ChronologyResult} />
          )}
          <p className="mt-6 text-xs leading-relaxed text-cream-faint">
            Generated by Counsellum from the text provided. Not legal advice —
            review against the source document before relying on it.
          </p>
        </div>
      )}
    </div>
  );
}

function QaView({ r }: { r: QaResult }) {
  return (
    <Panel className="p-7">
      <div className="flex items-center justify-between">
        <span className="label-eyebrow text-gold/80">Answer</span>
        <Pill tone={r.confidence === "high" ? "verified" : tone(r.confidence)}>
          {r.confidence} confidence
        </Pill>
      </div>
      <p className="mt-3 leading-relaxed text-cream-text">{r.answer}</p>
      {r.citations.length > 0 && (
        <>
          <Hairline className="my-5" />
          <span className="label-eyebrow text-cream-faint">From the document</span>
          <ul className="mt-3 space-y-4">
            {r.citations.map((c, i) => (
              <li key={i} className="border-l-2 border-gold/40 pl-4">
                <p className="text-sm italic text-cream-muted">“{c.quote}”</p>
                <p className="mt-1 text-xs text-cream-faint">{c.comment}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </Panel>
  );
}

function RedFlagView({ r }: { r: RedFlagResult }) {
  return (
    <div>
      <Panel className="p-6">
        <span className="label-eyebrow text-gold/80">Summary</span>
        <p className="mt-2 leading-relaxed text-cream-text">{r.summary}</p>
        <p className="mt-3 text-sm text-cream-faint">
          {r.flags.length} {r.flags.length === 1 ? "issue" : "issues"} flagged.
        </p>
      </Panel>
      <div className="mt-4 space-y-3">
        {r.flags.map((f, i) => (
          <Panel key={i} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-medium text-cream-text">{f.title}</h3>
              <Pill tone={tone(f.severity)}>{f.severity}</Pill>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-cream-muted">
              {f.detail}
            </p>
            {f.clause && (
              <p className="mt-3 border-l-2 border-ink-line pl-3 text-sm italic text-cream-faint">
                “{f.clause}”
              </p>
            )}
          </Panel>
        ))}
      </div>
    </div>
  );
}

function ChronologyView({ r }: { r: ChronologyResult }) {
  return (
    <Panel className="overflow-hidden">
      <div className="grid grid-cols-[10rem_1fr_10rem] gap-4 border-b border-ink-line px-5 py-3">
        {["Date", "Event", "Source"].map((h) => (
          <span key={h} className="label-eyebrow text-cream-faint">
            {h}
          </span>
        ))}
      </div>
      <div className="divide-y divide-ink-line">
        {r.events.map((e, i) => (
          <div key={i} className="grid grid-cols-[10rem_1fr_10rem] gap-4 px-5 py-3.5">
            <span className="text-sm font-medium text-cream-text">{e.date}</span>
            <span className="text-sm text-cream-muted">{e.description}</span>
            <span className="truncate text-xs text-cream-faint">{e.source}</span>
          </div>
        ))}
      </div>
      {r.note && (
        <p className="border-t border-ink-line px-5 py-3 text-xs text-cream-faint">
          {r.note}
        </p>
      )}
    </Panel>
  );
}
