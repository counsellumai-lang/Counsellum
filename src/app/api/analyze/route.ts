// Server-only route for the document-AI tools (Q&A, red-flag review, chronology).
// The Anthropic key is read here and never reaches the browser. Dormant by
// default: with no ANTHROPIC_API_KEY this returns 503 fast and the UI shows the
// "switch on AI" notice. Grounded prompts — analysis is drawn only from the
// supplied text; nothing is fabricated.

import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import type { AnalyzeRequest } from "@/lib/analyze";

export const runtime = "nodejs";
export const maxDuration = 60;

const QaSchema = z.object({
  answer: z.string(),
  citations: z.array(z.object({ quote: z.string(), comment: z.string() })),
  confidence: z.enum(["high", "medium", "low"]),
});

const RedFlagSchema = z.object({
  summary: z.string(),
  flags: z.array(
    z.object({
      severity: z.enum(["high", "medium", "low"]),
      title: z.string(),
      detail: z.string(),
      clause: z.string(),
    }),
  ),
});

const ChronologySchema = z.object({
  note: z.string(),
  events: z.array(
    z.object({
      date: z.string(),
      description: z.string(),
      source: z.string(),
    }),
  ),
});

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json({ ok: false, reason: "no_key" }, { status: 503 });
  }

  let body: AnalyzeRequest;
  try {
    body = (await request.json()) as AnalyzeRequest;
  } catch {
    return Response.json({ ok: false, reason: "bad_request" }, { status: 400 });
  }

  const text = (body.documentText ?? "").slice(0, 600_000).trim();
  if (!text) {
    return Response.json({ ok: false, reason: "no_text" }, { status: 400 });
  }

  const schema =
    body.mode === "qa"
      ? QaSchema
      : body.mode === "redflag"
        ? RedFlagSchema
        : ChronologySchema;

  const client = new Anthropic({ maxRetries: 0 });
  try {
    const response = await client.messages.parse(
      {
        model: "claude-opus-4-8",
        max_tokens: 8000,
        thinking: { type: "adaptive" },
        output_config: {
          effort: "medium",
          format: zodOutputFormat(schema),
        },
        system: systemPrompt(body.mode),
        messages: [{ role: "user", content: userPrompt(body, text) }],
      },
      { timeout: 50_000 },
    );

    const result = response.parsed_output;
    if (!result) {
      return Response.json({ ok: false, reason: "no_output" }, { status: 502 });
    }
    return Response.json({ ok: true, result });
  } catch {
    return Response.json({ ok: false, reason: "error" }, { status: 502 });
  }
}

function systemPrompt(mode: AnalyzeRequest["mode"]): string {
  const base =
    "You are a meticulous legal analyst assisting a solicitor in England and Wales. " +
    "Work ONLY from the document text supplied by the user. Never invent facts, clauses, parties, dates, figures or citations. " +
    "If the document does not contain the information, say so plainly. You are not giving legal advice; a qualified solicitor must review your output.";

  if (mode === "qa") {
    return (
      base +
      " Answer the user's question using only the document. Quote short, verbatim passages from the document as citations, each with a brief comment on relevance. " +
      "Set confidence to how directly the document supports the answer (high/medium/low); if the document does not address the question, say so and set confidence to low."
    );
  }
  if (mode === "redflag") {
    return (
      base +
      " Review the document for risk: unusual, onerous, one-sided, ambiguous or internally inconsistent provisions; unclear obligations; problematic dates or figures; and notably absent terms a document of this kind would normally contain. " +
      "For each issue give a severity (high/medium/low), a short title, a detail explaining the concern and what to check, and the relevant clause text quoted verbatim (leave clause empty for a missing-term concern). Provide a brief overall summary. Flag concerns to review — do not give definitive advice."
    );
  }
  return (
    base +
    " Extract every dated or clearly sequenced event from the document into a chronology. For each event give the date exactly as it appears (or '[undated]' if only relative), a concise description, and the source (a clause/paragraph reference or a short verbatim quote). Order events chronologically where dates allow. Use the note field to record any ambiguities or assumptions."
  );
}

function userPrompt(body: AnalyzeRequest, text: string): string {
  const parts: string[] = [];
  if (body.mode === "qa") {
    parts.push(`Question: ${(body.question ?? "").trim() || "Summarise this document."}`);
  }
  parts.push("Document:", text);
  return parts.join("\n\n");
}
