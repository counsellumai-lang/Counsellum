// Server-only route to live AI drafting. The Anthropic key is read here and
// never reaches the browser. Dormant by default: with no ANTHROPIC_API_KEY this
// returns 503 fast, and the drafting UI falls back to the deterministic draft.
//
// Modes: "new" (template / free-text), "improve" (paste-and-improve), "refine"
// (revise a prior draft). Formats: letter | email. Each successful draft is
// logged to ai_sessions for the firm's draft history.

import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { auth } from "@clerk/nextjs/server";
import { DraftDocumentSchema, type DraftRequest } from "@/lib/draftSchema";
import { FIRM, TEMPLATES, type DraftDocument } from "@/lib/drafting";
import { createUserSupabase } from "@/lib/supabase/server";
import { ensureFirm } from "@/data/db";

export const runtime = "nodejs"; // the Anthropic SDK needs Node, not Edge
export const maxDuration = 30;

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json({ ok: false, reason: "no_key" }, { status: 503 });
  }

  let body: DraftRequest;
  try {
    body = (await request.json()) as DraftRequest;
  } catch {
    return Response.json({ ok: false, reason: "bad_request" }, { status: 400 });
  }

  const client = new Anthropic({ maxRetries: 0 });
  try {
    const response = await client.messages.parse(
      {
        model: "claude-opus-4-8",
        max_tokens: 8000,
        thinking: { type: "adaptive" },
        output_config: {
          effort: "medium",
          format: zodOutputFormat(DraftDocumentSchema),
        },
        system: buildSystemPrompt(body),
        messages: [{ role: "user", content: buildUserPrompt(body) }],
      },
      { timeout: 18_000 },
    );

    const doc = response.parsed_output;
    if (!doc) {
      return Response.json({ ok: false, reason: "no_output" }, { status: 502 });
    }

    void logSession(body, doc, response.usage?.output_tokens ?? null);
    return Response.json({ ok: true, doc });
  } catch {
    return Response.json({ ok: false, reason: "error" }, { status: 502 });
  }
}

// Best-effort draft-history logging — never blocks or breaks the draft.
async function logSession(
  body: DraftRequest,
  doc: DraftDocument,
  tokens: number | null,
) {
  try {
    const firmId = await ensureFirm();
    if (!firmId) return;
    let userId: string | null = null;
    try {
      userId = (await auth()).userId ?? null;
    } catch {
      /* no auth context */
    }
    const sb = createUserSupabase();
    await sb.from("ai_sessions").insert({
      firm_id: firmId,
      matter_id: body.matterId ?? null,
      clerk_user_id: userId,
      template: templateLabel(body.templateId) ?? body.mode ?? "new",
      tone: body.tone,
      prompt:
        body.instruction?.trim() ||
        body.freeText?.trim() ||
        (body.sourceText ? "Improve pasted text" : "") ||
        templateLabel(body.templateId) ||
        "",
      response: doc,
      tokens_used: tokens,
    });
  } catch {
    /* logging is best-effort */
  }
}

function buildSystemPrompt(body: DraftRequest): string {
  const email = body.format === "email";
  return [
    `You are a senior solicitor at ${FIRM.name} (${FIRM.descriptor}), ${FIRM.address.join(
      ", ",
    )}. ${FIRM.regulated} The fee earner is ${FIRM.solicitor}, ${FIRM.solicitorTitle}.`,
    `You draft legal documents for clients in England and Wales in the firm's house style: precise, formal and measured. You never write conversationally and never address the reader as an AI assistant. Produce a finished document, not a chat reply.`,
    `Return the document by filling the structured fields you are given:`,
    `- Attendance notes and file notes: set kind to "note", fill headerMeta (Matter, Our reference, Date, Fee earner, Present, Time engaged, Location as appropriate) and sections (each a heading with paragraphs).`,
    `- Letters: set kind to "letter" and fill recipientLines, subject, salutation ("Dear Sirs," for an organisation; "Dear Ms/Mr <Surname>," for a named individual), sections (paragraphs), closing ("Yours faithfully," after "Dear Sirs,"; "Yours sincerely," after a named salutation) and signatureLines.`,
    `- Emails: set kind to "email", fill recipientLines (the addressee), subject (a clear email subject line), salutation (e.g. "Dear Ms Ellison,"), sections (concise body paragraphs), closing ("Kind regards," or "Yours sincerely,") and signatureLines. Do not include a postal letterhead block.`,
    email
      ? `Produce the output as an EMAIL (kind "email"): clear and a touch less formal than a letter, but still professional.`
      : `Unless a note is requested, produce a letter (kind "letter").`,
    `Always set ourRef to the matter's file reference and date to a UK long-form date such as "15 June 2026".`,
    `Cite the relevant Civil Procedure Rule, pre-action protocol or statute only where it genuinely applies. Never invent case citations, monetary figures, sums or dates: where a specific figure or fact has not been supplied, use a clearly bracketed placeholder such as [amount] or [date to be confirmed].`,
    `Apply the requested tone: "Formal" — standard solicitor's correspondence; "Plain English" — clear and jargon-free but still professional; "Without Prejudice" — settlement register, and also set marking to "WITHOUT PREJUDICE SAVE AS TO COSTS"; "Assertive" — firm and robust while remaining professional and accurate.`,
  ].join("\n\n");
}

function templateLabel(id?: string): string | undefined {
  return TEMPLATES.find((t) => t.id === id)?.name;
}

function matterContext(body: DraftRequest): string[] {
  const lines = [
    `Matter: ${body.matter.name}`,
    `Practice area: ${body.matter.area}`,
    `Our client: ${body.matter.clientName}`,
    `Other party: ${body.matter.party}`,
    `File reference: ${body.matter.ref}`,
  ];
  if (body.matter.summary) lines.push(`Background: ${body.matter.summary}`);
  if (body.keyDates?.length) {
    lines.push("Key dates on the matter:");
    for (const d of body.keyDates) {
      lines.push(`- ${d.title}: ${d.dueDate}${d.cprRule ? ` (${d.cprRule})` : ""}`);
    }
  }
  lines.push(`Tone: ${body.tone}.`);
  if (body.format === "email") lines.push("Format: email.");
  return lines;
}

function buildUserPrompt(body: DraftRequest): string {
  const mode = body.mode ?? "new";

  if (mode === "improve") {
    return [
      "Improve the following text, applying the matter context where relevant.",
      body.instruction?.trim()
        ? `Instruction: ${body.instruction.trim()}`
        : "Instruction: tighten and clarify the text while preserving its meaning.",
      ...matterContext(body),
      "",
      "Text to improve:",
      body.sourceText ?? "",
    ].join("\n");
  }

  if (mode === "refine") {
    return [
      "Revise the previous draft according to this instruction, keeping everything else intact and consistent.",
      `Instruction: ${body.instruction?.trim() || "tighten and improve the draft."}`,
      ...matterContext(body),
      "",
      "Previous draft (JSON):",
      JSON.stringify(body.priorDraft ?? {}),
    ].join("\n");
  }

  // mode "new"
  const lines = ["Draft a document for the following matter.", ...matterContext(body)];
  const label = templateLabel(body.templateId);
  if (label) lines.push(`Document type: ${label}.`);
  const free = body.freeText?.trim();
  if (free) lines.push(`Instruction: ${free}`);
  else if (label)
    lines.push(`Produce a complete ${label.toLowerCase()} appropriate to this matter.`);
  return lines.join("\n");
}
