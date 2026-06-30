// Structured-output contract for live AI drafting.
//
// DraftDocumentSchema is a Zod mirror of the DraftDocument interface in
// drafting.ts — so a live Claude response parsed against it drops straight into
// DraftDocumentView and the Word/PDF exporters with no other changes.
//
// DraftRequest is the payload the drafting UI POSTs to /api/draft. It is a plain
// interface (no Zod), so the client can `import type` it without bundling Zod.

import { z } from "zod";
import type { TemplateId, DraftDocument } from "@/lib/drafting";

export type Tone = "Formal" | "Plain English" | "Without Prejudice" | "Assertive";

export const TONES: Tone[] = [
  "Formal",
  "Plain English",
  "Without Prejudice",
  "Assertive",
];

export type DraftMode = "new" | "improve" | "refine";
export type DraftFormat = "letter" | "email";

export interface DraftRequest {
  mode?: DraftMode; // default "new"
  templateId?: TemplateId;
  freeText?: string;
  tone: Tone;
  format?: DraftFormat; // default "letter"
  sourceText?: string; // paste-and-improve: the text to improve
  instruction?: string; // improve / refine instruction
  priorDraft?: DraftDocument; // refine: the draft to revise
  matterId?: string; // for draft-history logging
  matter: {
    name: string;
    area: string;
    party: string;
    ref: string;
    clientName: string;
    summary: string;
    openedDate: string;
  };
  keyDates: { title: string; dueDate: string; cprRule: string }[];
}

const DraftSectionSchema = z.object({
  heading: z.string().optional(),
  paragraphs: z.array(z.string()),
});

const HeaderMetaSchema = z.object({
  label: z.string(),
  value: z.string(),
});

// Mirrors DraftDocument in src/lib/drafting.ts exactly.
export const DraftDocumentSchema = z.object({
  kind: z.enum(["letter", "note", "email"]),
  templateName: z.string(),
  marking: z.string().optional(),
  ourRef: z.string(),
  date: z.string(),
  recipientLines: z.array(z.string()).optional(),
  subject: z.string(),
  salutation: z.string().optional(),
  sections: z.array(DraftSectionSchema),
  closing: z.string().optional(),
  signatureLines: z.array(z.string()).optional(),
  headerMeta: z.array(HeaderMetaSchema).optional(),
});
