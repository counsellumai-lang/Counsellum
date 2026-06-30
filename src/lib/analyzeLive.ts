// Client seam to the document-AI route. Calls our own /api/analyze (the key
// stays server-side). NEVER throws: resolves to the parsed result, or null on
// any error/timeout/non-ok (including the dormant 503 when no key is set).

import type { AnalyzeRequest, AnalyzeResult } from "@/lib/analyze";

export async function analyzeDocument(
  input: AnalyzeRequest,
): Promise<AnalyzeResult | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 55_000);
  try {
    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { ok?: boolean; result?: AnalyzeResult };
    return data?.ok && data.result ? data.result : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
