// CPR / limitation deadline calculator (brief §5.2 & §5.5).
//
// Given a trigger event and its date, derives the standard dependent deadlines,
// each carrying the rule that produced it (the product's trust story: no date
// appears without a citation). Procedural steps use calendar/corresponding-date
// maths with weekend roll-forward (CPR 2.8(5)); statutory limitation dates are
// shown exactly. These are CANDIDATE dates to verify — bank-holiday closures and
// protocol variations are not modelled, and the solicitor remains responsible
// (see the non-removable disclaimer on the Deadlines tab).

export interface CprTrigger {
  id: string;
  label: string;
}

export interface DerivedDeadline {
  title: string;
  dueDate: string; // ISO yyyy-mm-dd
  cprRule: string;
  derivedFrom: string;
}

export const CPR_TRIGGERS: CprTrigger[] = [
  { id: "claim_issued", label: "Claim form issued (civil)" },
  { id: "claim_served", label: "Claim form served (civil)" },
  { id: "particulars_served", label: "Particulars of claim served (civil)" },
  { id: "lba_sent", label: "Letter before action sent (pre-action)" },
  { id: "part36_made", label: "Part 36 offer made" },
  { id: "dismissal", label: "Effective date of dismissal (employment)" },
  { id: "contract_breach", label: "Breach of contract — claim accrued" },
  { id: "tort_damage", label: "Damage suffered — tort claim accrued" },
  { id: "pi_injury", label: "Injury / date of knowledge (personal injury)" },
];

/* — UTC date maths (UTC avoids timezone off-by-one on date-only values) — */
function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setUTCDate(r.getUTCDate() + n);
  return r;
}
function addMonths(d: Date, n: number): Date {
  const day = d.getUTCDate();
  const r = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1));
  const lastDay = new Date(
    Date.UTC(r.getUTCFullYear(), r.getUTCMonth() + 1, 0),
  ).getUTCDate();
  r.setUTCDate(Math.min(day, lastDay)); // corresponding-date rule, clamped to month end
  return r;
}
function addYears(d: Date, n: number): Date {
  return addMonths(d, n * 12);
}
// CPR 2.8(5): if a period ends on a day the court office is closed, time runs to
// the next day it is open. We model weekends (not bank holidays).
function rollForward(d: Date): Date {
  const r = new Date(d);
  const day = r.getUTCDay();
  if (day === 6) r.setUTCDate(r.getUTCDate() + 2);
  else if (day === 0) r.setUTCDate(r.getUTCDate() + 1);
  return r;
}
function iso(d: Date): string {
  return d.toISOString().slice(0, 10);
}
function long(d: Date): string {
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function computeDeadlines(
  triggerId: string,
  dateIso: string,
): DerivedDeadline[] {
  const base = new Date(`${dateIso}T00:00:00Z`);
  if (isNaN(base.getTime())) return [];
  const from = long(base);

  switch (triggerId) {
    case "claim_issued":
      return [
        {
          title: "Serve the claim form",
          dueDate: iso(rollForward(addMonths(base, 4))),
          cprRule: "CPR 7.5(1)",
          derivedFrom: `Within 4 months after the claim form was issued (${from}), where served within the jurisdiction (6 months if served out of the jurisdiction, CPR 7.5(2)).`,
        },
      ];
    case "claim_served":
      return [
        {
          title: "File and serve Particulars of Claim",
          dueDate: iso(rollForward(addDays(base, 14))),
          cprRule: "CPR 7.4(1)",
          derivedFrom: `Within 14 days after service of the claim form (${from}), and in any event within the period for serving the claim form.`,
        },
      ];
    case "particulars_served":
      return [
        {
          title: "File Acknowledgment of Service",
          dueDate: iso(rollForward(addDays(base, 14))),
          cprRule: "CPR 10.3(1)",
          derivedFrom: `14 days after service of the particulars of claim (${from}).`,
        },
        {
          title: "File Defence",
          dueDate: iso(rollForward(addDays(base, 14))),
          cprRule: "CPR 15.4(1)",
          derivedFrom: `14 days after service of the particulars (${from}) — extended to 28 days (by ${long(rollForward(addDays(base, 28)))}) if an acknowledgment of service is filed.`,
        },
      ];
    case "lba_sent":
      return [
        {
          title: "Response to letter before action due",
          dueDate: iso(rollForward(addDays(base, 14))),
          cprRule: "Pre-Action Protocol",
          derivedFrom: `A reasonable time to respond — commonly 14 days from the letter (${from}); some protocols allow longer (e.g. 21 days, or up to 3 months for personal injury / clinical negligence).`,
        },
      ];
    case "part36_made":
      return [
        {
          title: "End of Part 36 relevant period",
          dueDate: iso(rollForward(addDays(base, 21))),
          cprRule: "CPR 36.5(1)(c)",
          derivedFrom: `Relevant period of not less than 21 days from the date the offer was made (${from}).`,
        },
      ];
    case "dismissal":
      return [
        {
          title: "Present ET1 claim (unfair dismissal)",
          dueDate: iso(addDays(addMonths(base, 3), -1)),
          cprRule: "ERA 1996 s.111(2)",
          derivedFrom: `Three months less one day from the effective date of dismissal (${from}). ACAS early conciliation 'stops the clock' and extends this — recalculate once the EC certificate dates are known.`,
        },
      ];
    case "contract_breach":
      return [
        {
          title: "Limitation expires (contract)",
          dueDate: iso(addYears(base, 6)),
          cprRule: "Limitation Act 1980 s.5",
          derivedFrom: `Six years from the date the cause of action accrued — the breach (${from}).`,
        },
      ];
    case "tort_damage":
      return [
        {
          title: "Limitation expires (tort)",
          dueDate: iso(addYears(base, 6)),
          cprRule: "Limitation Act 1980 s.2",
          derivedFrom: `Six years from the date the damage was suffered (${from}).`,
        },
      ];
    case "pi_injury":
      return [
        {
          title: "Limitation expires (personal injury)",
          dueDate: iso(addYears(base, 3)),
          cprRule: "Limitation Act 1980 s.11",
          derivedFrom: `Three years from the date of injury or the claimant's date of knowledge (${from}).`,
        },
      ];
    default:
      return [];
  }
}
