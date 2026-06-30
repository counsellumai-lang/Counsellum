// Shared types for the document-AI tools (brief §5.1): ask-a-question,
// red-flag review, and chronology builder. Client-safe — NO Zod here (the Zod
// schemas live in the /api/analyze route so they aren't bundled to the browser).

export type AnalyzeMode = "qa" | "redflag" | "chronology";

export const ANALYZE_MODES: {
  id: AnalyzeMode;
  label: string;
  blurb: string;
}[] = [
  {
    id: "qa",
    label: "Ask a question",
    blurb: "Ask anything about the document and get an answer grounded in its text, with supporting quotes.",
  },
  {
    id: "redflag",
    label: "Red-flag review",
    blurb: "Surface risky, one-sided, ambiguous or missing clauses, each with a severity rating.",
  },
  {
    id: "chronology",
    label: "Build a chronology",
    blurb: "Extract every dated event into an ordered chronology with its source.",
  },
];

export type Severity = "high" | "medium" | "low";

export interface Citation {
  quote: string;
  comment: string;
}
export interface QaResult {
  answer: string;
  citations: Citation[];
  confidence: Severity;
}

export interface RedFlag {
  severity: Severity;
  title: string;
  detail: string;
  clause: string;
}
export interface RedFlagResult {
  summary: string;
  flags: RedFlag[];
}

export interface ChronologyEvent {
  date: string;
  description: string;
  source: string;
}
export interface ChronologyResult {
  note: string;
  events: ChronologyEvent[];
}

export type AnalyzeResult = QaResult | RedFlagResult | ChronologyResult;

export interface AnalyzeRequest {
  mode: AnalyzeMode;
  documentText: string;
  question?: string;
  matterId?: string;
}
