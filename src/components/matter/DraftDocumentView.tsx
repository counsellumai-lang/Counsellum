import type { DraftDocument } from "@/lib/drafting";
import { FIRM } from "@/lib/drafting";

// Renders a generated draft as a sheet of paper — a proper legal document,
// never a chat bubble. Ink-on-cream, serif, generously set.
export function DraftDocumentView({ doc }: { doc: DraftDocument }) {
  if (doc.kind === "email") {
    return (
      <article className="mx-auto max-w-[46rem] bg-paper px-14 py-12 text-ink-text shadow-[0_8px_60px_rgba(0,0,0,0.45)]">
        <EmailBody doc={doc} />
      </article>
    );
  }

  return (
    <article className="mx-auto max-w-[46rem] bg-paper px-14 py-12 text-ink-text shadow-[0_8px_60px_rgba(0,0,0,0.45)]">
      {/* Letterhead */}
      <header className="border-b border-ink-text/15 pb-6 text-center">
        <p className="font-serif text-2xl tracking-tight text-ink-text">
          {FIRM.name}
        </p>
        <p className="mt-1 font-mono text-[0.625rem] uppercase tracking-[0.22em] text-ink-text/55">
          {FIRM.descriptor}
        </p>
        <p className="mt-2 text-xs text-ink-text/60">
          {FIRM.address.join(", ")} · {FIRM.contact}
        </p>
      </header>

      {doc.kind === "note" ? (
        <NoteBody doc={doc} />
      ) : (
        <LetterBody doc={doc} />
      )}
    </article>
  );
}

function EmailBody({ doc }: { doc: DraftDocument }) {
  const meta = (label: string, value: string) => (
    <p>
      <span className="mr-2 inline-block w-16 uppercase tracking-wider text-ink-text/45">
        {label}
      </span>
      {value}
    </p>
  );
  return (
    <div className="text-[0.9375rem] leading-7">
      <div className="space-y-1 border-b border-ink-text/15 pb-4 font-mono text-xs text-ink-text/70">
        {meta("From", `${FIRM.solicitor}, ${FIRM.name}`)}
        {doc.recipientLines && doc.recipientLines.length > 0
          ? meta("To", doc.recipientLines.join(", "))
          : null}
        {meta("Subject", doc.subject)}
      </div>

      {doc.marking && (
        <p className="mt-4 font-mono text-xs font-medium uppercase tracking-[0.12em] text-ink-text">
          {doc.marking}
        </p>
      )}
      {doc.salutation && <p className="mt-5">{doc.salutation}</p>}

      <div className="mt-4 space-y-4">
        {doc.sections.flatMap((s, si) =>
          s.paragraphs.map((p, pi) => <p key={`${si}-${pi}`}>{p}</p>),
        )}
      </div>

      {doc.closing && <p className="mt-6">{doc.closing}</p>}
      {doc.signatureLines && (
        <div className="mt-2 space-y-0.5">
          {doc.signatureLines.map((l, i) => (
            <p key={i} className={i === 0 ? "font-semibold" : "text-ink-text/75"}>
              {l}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

function LetterBody({ doc }: { doc: DraftDocument }) {
  return (
    <div className="mt-8 text-[0.9375rem] leading-7">
      {/* Reference + date */}
      <div className="flex justify-between text-xs text-ink-text/70">
        <span>Our ref: {doc.ourRef}</span>
        <span>{doc.date}</span>
      </div>

      {/* Recipient */}
      {doc.recipientLines && (
        <div className="mt-8 space-y-0.5">
          {doc.recipientLines.map((l, i) => (
            <p key={i}>{l}</p>
          ))}
        </div>
      )}

      {doc.marking && (
        <p className="mt-8 font-mono text-xs font-medium uppercase tracking-[0.12em] text-ink-text">
          {doc.marking}
        </p>
      )}

      {doc.salutation && <p className="mt-6">{doc.salutation}</p>}

      {/* Subject */}
      <p className="mt-5 font-semibold underline decoration-ink-text/40 underline-offset-4">
        {doc.subject}
      </p>

      {/* Body */}
      <div className="mt-5 space-y-4 text-justify">
        {doc.sections.flatMap((s, si) =>
          s.paragraphs.map((p, pi) => <p key={`${si}-${pi}`}>{p}</p>),
        )}
      </div>

      {/* Sign-off */}
      {doc.closing && <p className="mt-8">{doc.closing}</p>}
      {doc.signatureLines && (
        <div className="mt-12 space-y-0.5">
          {doc.signatureLines.map((l, i) => (
            <p key={i} className={i === 0 ? "font-semibold" : "text-ink-text/75"}>
              {l}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

function NoteBody({ doc }: { doc: DraftDocument }) {
  return (
    <div className="mt-8 text-[0.9375rem] leading-7">
      <h2 className="text-center font-mono text-sm font-medium uppercase tracking-[0.28em] text-ink-text">
        Attendance Note
      </h2>

      {/* Meta grid */}
      {doc.headerMeta && (
        <dl className="mt-7 grid grid-cols-[9rem_1fr] gap-x-4 gap-y-2 border-y border-ink-text/15 py-5 text-sm">
          {doc.headerMeta.map((m) => (
            <div key={m.label} className="contents">
              <dt className="font-mono text-xs uppercase tracking-wider text-ink-text/55">
                {m.label}
              </dt>
              <dd className="text-ink-text">{m.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {/* Sections */}
      <div className="mt-7 space-y-6">
        {doc.sections.map((s, si) => (
          <section key={si}>
            {s.heading && (
              <h3 className="font-semibold text-ink-text">{s.heading}</h3>
            )}
            <div className="mt-1.5 space-y-3 text-justify">
              {s.paragraphs.map((p, pi) => (
                <p key={pi}>{p}</p>
              ))}
            </div>
          </section>
        ))}
      </div>

      <p className="mt-10 text-xs text-ink-text/60">
        Prepared by {FIRM.solicitor}, {FIRM.solicitorTitle} · {FIRM.name}
      </p>
    </div>
  );
}
