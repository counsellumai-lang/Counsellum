"use client";

import { useState } from "react";
import { Hairline, Panel, Pill, SectionLabel } from "@/components/ui";
import { LIMITATION_CLAIMS, computeLimitation } from "@/lib/limitation";

const fieldCls =
  "h-10 w-full rounded-sm border border-ink-line bg-ink px-3 text-sm text-cream-text focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold/60";
const labelCls = "label-eyebrow text-cream-faint";

export default function LimitationPage() {
  const [claimId, setClaimId] = useState(LIMITATION_CLAIMS[0].id);
  const [date, setDate] = useState("");
  const claim = LIMITATION_CLAIMS.find((c) => c.id === claimId)!;
  const result = date ? computeLimitation(claimId, date) : null;

  const d = result?.daysRemaining ?? 0;
  const tone = d < 0 ? "urgent" : d <= 30 ? "urgent" : d <= 90 ? "gold" : "verified";
  const remaining =
    d < 0
      ? `Out of time by ${Math.abs(d)} ${Math.abs(d) === 1 ? "day" : "days"}`
      : d === 0
        ? "Expires today"
        : `${d} ${d === 1 ? "day" : "days"} remaining`;

  return (
    <div className="mx-auto max-w-3xl px-10 py-12">
      <SectionLabel>Tools</SectionLabel>
      <h1 className="mt-3 font-serif text-5xl tracking-tight text-cream-text">
        Limitation checker
      </h1>
      <p className="mt-3 max-w-xl text-cream-muted">
        Pick the claim type and the relevant date to see when limitation expires
        — and how long is left.
      </p>

      <Panel className="mt-8 p-7">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Claim type</label>
            <select
              value={claimId}
              onChange={(e) => setClaimId(e.target.value)}
              className={`mt-2 ${fieldCls}`}
            >
              {LIMITATION_CLAIMS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>{claim.dateLabel}</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={`mt-2 ${fieldCls}`}
            />
          </div>
        </div>
      </Panel>

      {result ? (
        <Panel raised className="mt-5 p-7">
          <span className="label-eyebrow text-gold/80">Limitation expires</span>
          <div className="mt-2 flex flex-wrap items-baseline gap-4">
            <p className="font-serif text-4xl tracking-tight text-cream-text">
              {result.expiryLong}
            </p>
            <Pill tone={tone}>{remaining}</Pill>
          </div>
          <Hairline className="my-5" />
          <p className="text-sm leading-relaxed text-cream-muted">{result.basis}</p>
          {result.note && (
            <p className="mt-2 text-sm leading-relaxed text-cream-faint">
              {result.note}
            </p>
          )}
        </Panel>
      ) : (
        <p className="mt-5 text-sm text-cream-faint">
          Enter a date to calculate the limitation expiry.
        </p>
      )}

      <p className="mt-8 text-xs leading-relaxed text-cream-faint">
        A guide for triage only — long-stops, date-of-knowledge, deliberate
        concealment and disability can change the position, and the court&apos;s
        s.33 discretion may apply. Verify before advising or issuing. Not legal
        advice.
      </p>
    </div>
  );
}
