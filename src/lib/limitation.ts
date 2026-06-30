// Limitation checker (brief §5.2/§5.5): given a claim type and the relevant
// date, work out when limitation expires and how long is left. Pure + client-
// safe (instant triage, no matter required). Candidate dates to verify — the
// long-stops, knowledge/deliberate-concealment extensions and disability rules
// are flagged, not fully modelled. Not legal advice.

export interface LimitationClaim {
  id: string;
  label: string;
  dateLabel: string;
  basis: string;
  note?: string;
}

export interface LimitationResult {
  expiry: string; // ISO yyyy-mm-dd
  expiryLong: string; // "29 April 2029"
  daysRemaining: number;
  basis: string;
  note?: string;
}

export const LIMITATION_CLAIMS: LimitationClaim[] = [
  { id: "contract", label: "Breach of contract", dateLabel: "Date of breach", basis: "Limitation Act 1980 s.5 — six years from the date the cause of action accrued." },
  { id: "tort", label: "Tort (general)", dateLabel: "Date damage was suffered", basis: "Limitation Act 1980 s.2 — six years from the date the cause of action accrued." },
  { id: "pi", label: "Personal injury", dateLabel: "Date of injury / knowledge", basis: "Limitation Act 1980 s.11 — three years from injury or the claimant's date of knowledge.", note: "The court has a discretion to extend time under s.33." },
  { id: "latent", label: "Latent damage (negligence, not PI)", dateLabel: "Date of knowledge", basis: "Limitation Act 1980 s.14A — three years from the date of knowledge.", note: "Subject to a 15-year long-stop from the negligent act or omission (s.14B), which this does not compute." },
  { id: "defamation", label: "Defamation", dateLabel: "Date of publication", basis: "Limitation Act 1980 s.4A — one year from the date of publication." },
  { id: "contribution", label: "Contribution between wrongdoers", dateLabel: "Date judgment/settlement was made", basis: "Limitation Act 1980 s.10 — two years from the right to contribution arising." },
  { id: "land", label: "Recovery of land", dateLabel: "Date the right of action accrued", basis: "Limitation Act 1980 s.15 — twelve years from the date the right of action accrued." },
  { id: "ufd", label: "Unfair dismissal (Employment Tribunal)", dateLabel: "Effective date of dismissal", basis: "ERA 1996 s.111(2) — three months less one day from the effective date of dismissal.", note: "ACAS early conciliation 'stops the clock' and extends this — recalculate once the EC certificate dates are known." },
  { id: "jr", label: "Judicial review", dateLabel: "Date of the decision", basis: "CPR 54.5 — promptly, and in any event not later than three months after the grounds first arose.", note: "Some contexts have shorter limits (e.g. six weeks for planning and procurement)." },
];

/* — UTC date maths (corresponding-date rule, clamped to month end) — */
function addMonths(d: Date, n: number): Date {
  const day = d.getUTCDate();
  const r = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1));
  const last = new Date(Date.UTC(r.getUTCFullYear(), r.getUTCMonth() + 1, 0)).getUTCDate();
  r.setUTCDate(Math.min(day, last));
  return r;
}
function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setUTCDate(r.getUTCDate() + n);
  return r;
}

export function computeLimitation(
  claimId: string,
  dateIso: string,
): LimitationResult | null {
  const claim = LIMITATION_CLAIMS.find((c) => c.id === claimId);
  const base = new Date(`${dateIso}T00:00:00Z`);
  if (!claim || isNaN(base.getTime())) return null;

  let expiry: Date;
  switch (claimId) {
    case "contract":
    case "tort":
    case "land":
      expiry = addMonths(base, (claimId === "land" ? 12 : 6) * 12);
      break;
    case "pi":
    case "latent":
      expiry = addMonths(base, 3 * 12);
      break;
    case "defamation":
      expiry = addMonths(base, 12);
      break;
    case "contribution":
      expiry = addMonths(base, 24);
      break;
    case "ufd":
      expiry = addDays(addMonths(base, 3), -1);
      break;
    case "jr":
      expiry = addMonths(base, 3);
      break;
    default:
      return null;
  }

  const today = new Date();
  const todayUTC = Date.UTC(
    today.getUTCFullYear(),
    today.getUTCMonth(),
    today.getUTCDate(),
  );
  const daysRemaining = Math.round((expiry.getTime() - todayUTC) / 86_400_000);

  return {
    expiry: expiry.toISOString().slice(0, 10),
    expiryLong: expiry.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }),
    daysRemaining,
    basis: claim.basis,
    note: claim.note,
  };
}
