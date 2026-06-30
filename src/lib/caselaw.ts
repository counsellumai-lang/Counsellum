import "server-only";

// Live case law search via the National Archives "Find Case Law" Atom feed
// (brief §7.3, source 2). Free, official, commercially licensed. No API key.

export interface CaseResult {
  title: string;
  url: string;
  court?: string;
  date?: string;
}

const FIND_CASELAW_ATOM = "https://caselaw.nationalarchives.gov.uk/atom.xml";

export async function searchCaseLaw(query: string): Promise<CaseResult[]> {
  const q = query.trim();
  if (!q) return [];
  try {
    const res = await fetch(
      `${FIND_CASELAW_ATOM}?query=${encodeURIComponent(q)}`,
      { signal: AbortSignal.timeout(9000), next: { revalidate: 600 } },
    );
    if (!res.ok) return [];
    const xml = await res.text();

    const results: CaseResult[] = [];
    for (const entry of xml.split(/<entry[\s>]/).slice(1, 31)) {
      const title = decode(grab(entry, /<title[^>]*>([\s\S]*?)<\/title>/));
      const url =
        grab(entry, /<link[^>]*href="([^"]+)"/) ||
        grab(entry, /<id>([^<]+)<\/id>/);
      const date = grab(
        entry,
        /<(?:published|updated)>([^<]+)<\/(?:published|updated)>/,
      ).slice(0, 10);
      if (title && url) {
        results.push({ title, url, court: courtFromUrl(url), date: date || undefined });
      }
    }
    return results;
  } catch {
    return [];
  }
}

function grab(s: string, re: RegExp): string {
  const m = s.match(re);
  return m ? m[1].trim() : "";
}

function decode(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"');
}

// Infer the court from the judgment URL path, e.g. /ewca/civ/2024/123.
const COURTS: Record<string, string> = {
  uksc: "Supreme Court",
  ukpc: "Privy Council",
  ewca: "Court of Appeal",
  ewhc: "High Court",
  ewcop: "Court of Protection",
  ewfc: "Family Court",
  ukut: "Upper Tribunal",
  ukeat: "Employment Appeal Tribunal",
  eat: "Employment Appeal Tribunal",
};
function courtFromUrl(url: string): string | undefined {
  const m = url.match(/nationalarchives\.gov\.uk\/([a-z]+)/i);
  return m ? COURTS[m[1].toLowerCase()] : undefined;
}
