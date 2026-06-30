"use client";

import { useMemo, useState } from "react";
import { Pill } from "@/components/ui";
import type { DocumentItem } from "@/data";
import { formatLong } from "@/lib/format";
import { cn } from "@/lib/cn";

export function DocumentsBrowser({ documents }: { documents: DocumentItem[] }) {
  const folders = useMemo(
    () => Array.from(new Set(documents.map((d) => d.folder))).sort(),
    [documents],
  );
  const [folder, setFolder] = useState<string>(folders[0]);
  const inFolder = documents.filter((d) => d.folder === folder);
  const [selectedId, setSelectedId] = useState<string>(inFolder[0]?.id);

  const selected =
    documents.find((d) => d.id === selectedId) ?? inFolder[0] ?? null;

  function pickFolder(f: string) {
    setFolder(f);
    const first = documents.find((d) => d.folder === f);
    if (first) setSelectedId(first.id);
  }

  return (
    <div className="grid h-[32rem] grid-cols-[14rem_1fr_22rem] overflow-hidden rounded-md border border-ink-line">
      {/* Folders */}
      <div className="border-r border-ink-line bg-ink-panel p-3">
        <span className="px-2 label-eyebrow text-cream-faint">Folders</span>
        <ul className="mt-3 space-y-0.5">
          {folders.map((f) => (
            <li key={f}>
              <button
                onClick={() => pickFolder(f)}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-sm px-2.5 py-2 text-left text-sm transition-colors",
                  f === folder
                    ? "bg-ink-raised text-cream-text"
                    : "text-cream-muted hover:bg-ink-raised/60 hover:text-cream-text",
                )}
              >
                <FolderIcon
                  className={cn(
                    "size-4",
                    f === folder ? "text-gold" : "text-cream-faint",
                  )}
                />
                {f}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* File list */}
      <div className="divide-y divide-ink-line overflow-y-auto bg-ink">
        {inFolder.map((d) => (
          <button
            key={d.id}
            onClick={() => setSelectedId(d.id)}
            className={cn(
              "flex w-full items-center gap-3 px-5 py-4 text-left transition-colors",
              d.id === selected?.id ? "bg-ink-raised/60" : "hover:bg-ink-raised/30",
            )}
          >
            <DocIcon className="size-5 text-cream-faint" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-cream-text">{d.name}</p>
              <p className="mt-0.5 text-xs text-cream-faint">
                {formatLong(d.updatedDate)} · {d.sizeKb} KB
              </p>
            </div>
            {d.aiFiled && <Pill tone="gold">AI</Pill>}
          </button>
        ))}
      </div>

      {/* Preview pane — a sheet of paper, the premium "legal Dropbox" feel */}
      <div className="border-l border-ink-line bg-ink-panel p-6">
        {selected ? (
          <>
            <span className="label-eyebrow text-cream-faint">Preview</span>
            <div className="mt-4 rounded-sm bg-paper p-6 text-ink-text shadow-[0_2px_24px_rgba(0,0,0,0.35)]">
              <p className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-ink-text/50">
                {selected.type}
              </p>
              <p className="mt-3 font-serif text-lg leading-snug">
                {selected.name.replace(/\.[^.]+$/, "")}
              </p>
              <div className="mt-4 space-y-1.5">
                <span className="block h-1.5 w-full rounded-full bg-ink-text/10" />
                <span className="block h-1.5 w-11/12 rounded-full bg-ink-text/10" />
                <span className="block h-1.5 w-4/5 rounded-full bg-ink-text/10" />
                <span className="block h-1.5 w-full rounded-full bg-ink-text/10" />
                <span className="block h-1.5 w-3/5 rounded-full bg-ink-text/10" />
              </div>
            </div>
            <dl className="mt-5 space-y-2 text-sm">
              <Row k="Folder" v={selected.folder} />
              <Row k="Updated" v={formatLong(selected.updatedDate)} />
              <Row k="Size" v={`${selected.sizeKb} KB`} />
              <Row k="Filed by" v={selected.aiFiled ? "Counsellum" : "A. Whitfield"} />
            </dl>
          </>
        ) : (
          <p className="text-sm text-cream-faint">Select a document.</p>
        )}
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-cream-faint">{k}</dt>
      <dd className="text-cream-text">{v}</dd>
    </div>
  );
}

function FolderIcon({ className }: { className?: string }) {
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
      <path d="M3.5 6.5c0-1 .8-1.8 1.8-1.8h3.4l1.8 2h8.2c1 0 1.8.8 1.8 1.8v9.2c0 1-.8 1.8-1.8 1.8H5.3c-1 0-1.8-.8-1.8-1.8z" />
    </svg>
  );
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
