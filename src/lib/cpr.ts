import "server-only";

// Live CPR accuracy check (brief §7.4). Fetches the Civil Procedure Rules 1998
// metadata from legislation.gov.uk and reports whether unapplied amendments are
// pending. Cached for an hour; a slow/failed fetch degrades to "unavailable"
// (red) rather than hanging or silently claiming "up to date".

export type CprState = "verified" | "pending" | "unavailable";

export interface CprStatus {
  state: CprState;
  label: string;
  detail: string;
  lastUpdated?: string;
  href: string;
}

// CPR 1998 = SI 1998/3132. Metadata (not the full rule text) lives at resources/data.xml.
const CPR_METADATA_URL =
  "https://www.legislation.gov.uk/uksi/1998/3132/resources/data.xml";
const CPR_CHANGES_URL =
  "https://www.legislation.gov.uk/changes/affected/uksi/1998/3132";

export async function getCprStatus(): Promise<CprStatus> {
  try {
    const res = await fetch(CPR_METADATA_URL, {
      headers: { Accept: "application/xml" },
      signal: AbortSignal.timeout(7000),
      next: { revalidate: 3600 }, // re-check at most hourly
    });
    if (!res.ok) return unavailable();

    const xml = await res.text();
    const pending = /<(?:ukm:)?UnappliedEffect[\s>]/.test(xml);
    const lastUpdated = extractDate(xml);

    if (pending) {
      return {
        state: "pending",
        label: "CPR · pending amendments",
        detail:
          "legislation.gov.uk shows amendments not yet applied to the published text. Verify against the current rules before relying on a deadline.",
        lastUpdated,
        href: CPR_CHANGES_URL,
      };
    }
    return {
      state: "verified",
      label: "CPR verified · up to date",
      detail: lastUpdated
        ? `Confirmed against legislation.gov.uk — up to date as of ${lastUpdated}.`
        : "Confirmed against legislation.gov.uk.",
      lastUpdated,
      href: CPR_CHANGES_URL,
    };
  } catch {
    return unavailable();
  }
}

function unavailable(): CprStatus {
  return {
    state: "unavailable",
    label: "CPR data unavailable",
    detail:
      "Could not reach legislation.gov.uk. Verify the current rules manually before filing or serving.",
    href: CPR_CHANGES_URL,
  };
}

function extractDate(xml: string): string | undefined {
  const m =
    xml.match(/<dc:modified>([^<]+)<\/dc:modified>/i) ||
    xml.match(/<dct:modified>([^<]+)<\/dct:modified>/i) ||
    xml.match(/Modified[^>]*\bDate="(\d{4}-\d{2}-\d{2})"/i) ||
    xml.match(/(?:RestrictStartDate|ValidDate)="(\d{4}-\d{2}-\d{2})"/i);
  if (!m) return undefined;
  const raw = m[1].slice(0, 10);
  const d = new Date(raw);
  if (isNaN(d.getTime())) return raw;
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
