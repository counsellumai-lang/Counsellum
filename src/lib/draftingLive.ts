// Client seam to live AI drafting. Calls our own /api/draft route (never the
// Anthropic API directly — the key stays server-side). This NEVER throws: it
// resolves to a DraftDocument on success, or null on any error/timeout/non-ok,
// so the caller can always fall back to the deterministic draft.

import type { DraftDocument } from "@/lib/drafting";
import type { DraftRequest } from "@/lib/draftSchema";

// Whether live drafting is switched on for the client. The route independently
// checks for the server API key; with the flag off we make no network call.
export function isLiveDraftingEnabled(): boolean {
  return process.env.NEXT_PUBLIC_LIVE_DRAFTING === "1";
}

const cache = new Map<string, Promise<DraftDocument | null>>();

function keyOf(input: DraftRequest): string {
  return JSON.stringify([
    input.matter.ref,
    input.templateId ?? "",
    input.tone,
    input.freeText ?? "",
    input.format ?? "letter",
  ]);
}

export function generateDraftLive(
  input: DraftRequest,
): Promise<DraftDocument | null> {
  // Only cache deterministic "new" requests (used by the flagship prefetch).
  // Improve / refine are one-off and must never be served from cache.
  const cacheable =
    (input.mode ?? "new") === "new" && !input.sourceText && !input.instruction;
  if (!cacheable) return run(input);

  const key = keyOf(input);
  const existing = cache.get(key);
  if (existing) return existing;

  const pending = run(input);
  cache.set(key, pending);
  // Drop failed results so a later attempt can retry; keep successes cached
  // (used by the flagship prefetch).
  void pending.then((doc) => {
    if (!doc) cache.delete(key);
  });
  return pending;
}

async function run(input: DraftRequest): Promise<DraftDocument | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20_000);
  try {
    const res = await fetch("/api/draft", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { ok?: boolean; doc?: DraftDocument };
    return data?.ok && data.doc ? data.doc : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
