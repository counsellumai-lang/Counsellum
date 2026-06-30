// In-memory data model for the Counsellum prototype.
// Representative, anonymised UK matters — never live client PII.

export type PracticeArea =
  | "Employment"
  | "Family"
  | "Conveyancing"
  | "Dispute Resolution";

export type MatterStatus =
  | "Active"
  | "Awaiting Response"
  | "On Hold"
  | "Closed";

export type TimelineKind =
  | "opened"
  | "filed"
  | "deadline"
  | "letter"
  | "hearing"
  | "note";

export interface TimelineEvent {
  id: string;
  date: string; // ISO date
  label: string;
  kind: TimelineKind;
}

export interface Deadline {
  id: string;
  matterId: string;
  title: string;
  dueDate: string; // ISO date
  cprRule: string; // e.g. "CPR 7.5(1)"
  derivedFrom: string; // plain-English explanation of how the date was produced
  verified: boolean; // carries the CPR accuracy badge
  urgent: boolean;
}

export type DocumentType =
  | "Letter"
  | "Pleading"
  | "Note"
  | "Contract"
  | "Evidence"
  | "Order";

export interface DocumentItem {
  id: string;
  matterId: string;
  name: string;
  type: DocumentType;
  folder: string;
  updatedDate: string; // ISO date
  aiFiled: boolean; // drafted/filed by Counsellum
  sizeKb: number;
  storagePath?: string; // set when an actual file is uploaded to Storage
}

export interface ActivityEntry {
  id: string;
  matterId: string;
  timestamp: string; // ISO datetime
  actor: string;
  action: string;
}

export interface MatterNote {
  id: string;
  matterId: string;
  date: string; // ISO datetime
  author: string;
  title: string;
  body: string;
  pinned?: boolean;
}

export interface Matter {
  id: string;
  ref: string; // file reference, e.g. "EMP-2026-014"
  name: string;
  area: PracticeArea;
  status: MatterStatus;
  party: string; // opposing / other party
  clientId: string;
  openedDate: string; // ISO date
  summary: string;
  flagship?: boolean; // the rehearsed demo matter
}

export interface Client {
  id: string;
  name: string;
  type: "Individual" | "Company";
  email: string;
  phone: string;
  since: string; // ISO date
}

export interface DraftTemplate {
  id: string;
  name: string;
  description: string;
}

export type CaseTreatment =
  | "Good law"
  | "Applied"
  | "Distinguished"
  | "Doubted";

export interface CaseSummary {
  id: string;
  name: string; // e.g. "Polkey v A E Dayton Services Ltd"
  citation: string; // e.g. "[1988] ICR 142"
  court: string; // e.g. "House of Lords"
  year: number;
  area: PracticeArea | "General";
  principle: string; // one-line ratio
  summary: string; // short plain-English summary
  treatment: CaseTreatment; // subsequent treatment flag
}
