import type {
  ActivityEntry,
  CaseSummary,
  Client,
  Deadline,
  DocumentItem,
  DraftTemplate,
  Matter,
  MatterNote,
  TimelineEvent,
} from "./types";

// All data below is representative / anonymised. No live client PII.
// Dates are anchored around mid-June 2026 (the demo "today").

export const clients: Client[] = [
  {
    id: "c-ellison",
    name: "Margaret Ellison",
    type: "Individual",
    email: "m.ellison@example.co.uk",
    phone: "07700 900181",
    since: "2026-02-03",
  },
  {
    id: "c-hartley",
    name: "Hartley & Rowe Holdings Ltd",
    type: "Company",
    email: "legal@hartleyrowe.example",
    phone: "020 7946 0102",
    since: "2025-11-18",
  },
  {
    id: "c-dawson",
    name: "James & Priya Dawson",
    type: "Individual",
    email: "dawson.home@example.co.uk",
    phone: "07700 900244",
    since: "2026-04-09",
  },
  {
    id: "c-okafor",
    name: "Adaeze Okafor",
    type: "Individual",
    email: "a.okafor@example.co.uk",
    phone: "07700 900315",
    since: "2026-01-22",
  },
];

export const matters: Matter[] = [
  {
    id: "m-ellison",
    ref: "EMP-2026-014",
    name: "Ellison v Brightwater Logistics Ltd",
    area: "Employment",
    status: "Active",
    party: "Brightwater Logistics Ltd",
    clientId: "c-ellison",
    openedDate: "2026-02-03",
    summary:
      "Unfair dismissal and unpaid notice following restructure. Pre-action correspondence underway; letter before action to be issued.",
    flagship: true,
  },
  {
    id: "m-dawson",
    ref: "CON-2026-051",
    name: "Dawson — 14 Alder Mews, purchase",
    area: "Conveyancing",
    status: "Awaiting Response",
    party: "Seller: T. Holloway",
    clientId: "c-dawson",
    openedDate: "2026-04-09",
    summary:
      "Freehold purchase of 14 Alder Mews. Enquiries raised with seller's solicitors; awaiting replies before exchange.",
  },
  {
    id: "m-okafor",
    ref: "FAM-2026-027",
    name: "Okafor — financial remedy",
    area: "Family",
    status: "Active",
    party: "Respondent: D. Okafor",
    clientId: "c-okafor",
    openedDate: "2026-01-22",
    summary:
      "Financial remedy proceedings following divorce. Form E exchange completed; first directions appointment listed.",
  },
  {
    id: "m-hartley",
    ref: "DR-2026-008",
    name: "Hartley & Rowe v Castlebrook Interiors",
    area: "Dispute Resolution",
    status: "On Hold",
    party: "Castlebrook Interiors Ltd",
    clientId: "c-hartley",
    openedDate: "2025-11-18",
    summary:
      "Breach of supply contract. Part 36 offer under consideration; matter paused pending client instructions.",
  },
];

export const timeline: TimelineEvent[] = [
  // Flagship matter — richly populated for the rehearsed path.
  { id: "t1", date: "2026-02-03", label: "Matter opened", kind: "opened" },
  { id: "t2", date: "2026-02-19", label: "Client care letter sent", kind: "letter" },
  { id: "t3", date: "2026-03-11", label: "Attendance note — initial conference", kind: "note" },
  { id: "t4", date: "2026-04-28", label: "ACAS early conciliation ended", kind: "filed" },
  { id: "t5", date: "2026-06-22", label: "Letter before action due", kind: "deadline" },
  { id: "t6", date: "2026-07-27", label: "ET1 limitation expires", kind: "deadline" },
];

export const deadlines: Deadline[] = [
  {
    id: "d1",
    matterId: "m-ellison",
    title: "Issue letter before action",
    dueDate: "2026-06-22",
    cprRule: "Pre-Action Protocol §6",
    derivedFrom:
      "14 days from close of ACAS early conciliation (28 Apr 2026) plus reasonable pre-action period.",
    verified: true,
    urgent: true,
  },
  {
    id: "d2",
    matterId: "m-ellison",
    title: "ET1 claim — limitation",
    dueDate: "2026-07-27",
    cprRule: "ERA 1996 s.111 (as extended)",
    derivedFrom:
      "Three months less one day from effective date of dismissal, extended by the ACAS conciliation stop-the-clock.",
    verified: true,
    urgent: false,
  },
  {
    id: "d3",
    matterId: "m-dawson",
    title: "Reply to seller's enquiries",
    dueDate: "2026-06-18",
    cprRule: "Law Society Conveyancing Protocol",
    derivedFrom: "10 working days from receipt of enquiries (4 Jun 2026).",
    verified: true,
    urgent: true,
  },
  {
    id: "d4",
    matterId: "m-okafor",
    title: "File updated Form E disclosure",
    dueDate: "2026-07-06",
    cprRule: "FPR 9.14(1)",
    derivedFrom: "21 days before the first appointment (27 Jul 2026).",
    verified: true,
    urgent: false,
  },
  {
    id: "d5",
    matterId: "m-hartley",
    title: "Respond to Part 36 offer",
    dueDate: "2026-06-30",
    cprRule: "CPR 36.5(1)(c)",
    derivedFrom: "Relevant period of 21 days from the date the offer was made (9 Jun 2026).",
    verified: true,
    urgent: false,
  },
];

export const documents: DocumentItem[] = [
  {
    id: "doc1",
    matterId: "m-ellison",
    name: "Client care letter — Ellison.pdf",
    type: "Letter",
    folder: "Correspondence",
    updatedDate: "2026-02-19",
    aiFiled: true,
    sizeKb: 86,
  },
  {
    id: "doc2",
    matterId: "m-ellison",
    name: "Attendance note — initial conference.docx",
    type: "Note",
    folder: "Notes",
    updatedDate: "2026-03-11",
    aiFiled: true,
    sizeKb: 42,
  },
  {
    id: "doc3",
    matterId: "m-ellison",
    name: "Contract of employment (2021).pdf",
    type: "Contract",
    folder: "Evidence",
    updatedDate: "2026-02-10",
    aiFiled: false,
    sizeKb: 318,
  },
  {
    id: "doc4",
    matterId: "m-ellison",
    name: "ACAS EC certificate.pdf",
    type: "Evidence",
    folder: "Evidence",
    updatedDate: "2026-04-28",
    aiFiled: false,
    sizeKb: 64,
  },
  {
    id: "doc5",
    matterId: "m-dawson",
    name: "Draft enquiries before contract.docx",
    type: "Letter",
    folder: "Correspondence",
    updatedDate: "2026-06-04",
    aiFiled: true,
    sizeKb: 51,
  },
  {
    id: "doc6",
    matterId: "m-okafor",
    name: "Form E — applicant.pdf",
    type: "Pleading",
    folder: "Disclosure",
    updatedDate: "2026-05-30",
    aiFiled: false,
    sizeKb: 412,
  },
];

export const activity: ActivityEntry[] = [
  // Flagship matter — a complete, timestamped audit trail.
  {
    id: "a1",
    matterId: "m-ellison",
    timestamp: "2026-02-03T10:05:00",
    actor: "A. Whitfield",
    action: "Opened matter and recorded client instructions",
  },
  {
    id: "a2",
    matterId: "m-ellison",
    timestamp: "2026-02-19T14:22:00",
    actor: "Counsellum",
    action: "Drafted client care letter and filed to Correspondence",
  },
  {
    id: "a3",
    matterId: "m-ellison",
    timestamp: "2026-03-11T16:48:00",
    actor: "A. Whitfield",
    action: "Recorded attendance note from initial conference",
  },
  {
    id: "a4",
    matterId: "m-ellison",
    timestamp: "2026-04-28T09:30:00",
    actor: "A. Whitfield",
    action: "Uploaded ACAS early conciliation certificate to Evidence",
  },
  {
    id: "a5",
    matterId: "m-ellison",
    timestamp: "2026-06-12T09:31:00",
    actor: "Counsellum",
    action: "Recalculated LBA deadline against Pre-Action Protocol §6",
  },
  {
    id: "a6",
    matterId: "m-ellison",
    timestamp: "2026-06-13T15:02:00",
    actor: "A. Whitfield",
    action: "Filed contract of employment to Evidence",
  },
  {
    id: "a7",
    matterId: "m-ellison",
    timestamp: "2026-06-13T15:20:00",
    actor: "Counsellum",
    action: "Reminder issued — letter before action due in 9 days",
  },
  // Other matters — enough to make each audit trail feel alive.
  {
    id: "a8",
    matterId: "m-dawson",
    timestamp: "2026-06-04T11:10:00",
    actor: "A. Whitfield",
    action: "Sent enquiries before contract to seller's solicitors",
  },
  {
    id: "a9",
    matterId: "m-dawson",
    timestamp: "2026-06-12T16:40:00",
    actor: "Counsellum",
    action: "Reminder issued — reply to enquiries due in 6 days",
  },
  {
    id: "a10",
    matterId: "m-okafor",
    timestamp: "2026-05-30T13:15:00",
    actor: "A. Whitfield",
    action: "Uploaded applicant's Form E to Disclosure",
  },
  {
    id: "a11",
    matterId: "m-okafor",
    timestamp: "2026-06-10T10:00:00",
    actor: "Counsellum",
    action: "Diarised first directions appointment for 27 Jul 2026",
  },
  {
    id: "a12",
    matterId: "m-hartley",
    timestamp: "2026-06-09T12:05:00",
    actor: "A. Whitfield",
    action: "Logged Part 36 offer received from Castlebrook Interiors",
  },
];

export const notes: MatterNote[] = [
  {
    id: "n1",
    matterId: "m-ellison",
    date: "2026-06-12T09:40:00",
    author: "A. Whitfield",
    title: "Case strategy — next steps",
    pinned: true,
    body: "Claim is in time: ACAS early conciliation concluded 28 Apr 2026, so the ET1 limitation runs to 27 Jul 2026.\n\nPriority is to issue the letter before action under Pre-Action Protocol §6 before 22 Jun and invite without-prejudice discussions. Prospects on unfair dismissal are good — no meaningful consultation and selection criteria not objectively applied.\n\nReserve the position on notice pay. Keep the Tribunal route open if no constructive response within 14 days.",
  },
  {
    id: "n2",
    matterId: "m-ellison",
    date: "2026-03-11T16:45:00",
    author: "A. Whitfield",
    title: "Initial conference — key points",
    body: "Client gave a clear, consistent account. Employed as Logistics Operations Manager from Mar 2019 to 30 Jan 2026. Dismissal framed as redundancy following a restructure, but no consultation meeting and no consideration of alternative roles.\n\nClient has the contract of employment and the redundancy letter. Advised on merits, time limits and the ACAS step. Client wishes to proceed.",
  },
  {
    id: "n3",
    matterId: "m-ellison",
    date: "2026-04-28T10:15:00",
    author: "A. Whitfield",
    title: "ACAS early conciliation concluded",
    body: "EC certificate issued today. Stop-the-clock period applied; limitation recalculated and diarised. Certificate filed to Evidence.",
  },
  {
    id: "n4",
    matterId: "m-dawson",
    date: "2026-06-04T11:20:00",
    author: "A. Whitfield",
    title: "Enquiries before contract raised",
    body: "Standard CPSE enquiries sent to the seller's solicitors, plus specific enquiries on the boundary to the rear and the FENSA certificate for the 2021 windows. Awaiting replies before we report to the client on title.",
  },
  {
    id: "n5",
    matterId: "m-okafor",
    date: "2026-06-10T10:05:00",
    author: "A. Whitfield",
    title: "Form E exchange complete",
    body: "Both parties' Form E disclosure now exchanged. Preparing the questionnaire and chronology ahead of the first directions appointment. Pension on a defined-benefit scheme — CETV obtained; PODE may be required.",
  },
  {
    id: "n6",
    matterId: "m-hartley",
    date: "2026-06-09T12:10:00",
    author: "A. Whitfield",
    title: "Part 36 offer — client to advise",
    pinned: true,
    body: "Castlebrook have made a Part 36 offer. Relevant period of 21 days runs to 30 Jun 2026. Matter on hold pending the client's instructions on whether to accept, reject or make a counter-offer. Cost consequences of late acceptance explained.",
  },
];

export const caseSummaries: CaseSummary[] = [
  {
    id: "case-polkey",
    name: "Polkey v A E Dayton Services Ltd",
    citation: "[1988] ICR 142",
    court: "House of Lords",
    year: 1988,
    area: "Employment",
    principle:
      "A procedurally unfair dismissal is not saved by arguing the outcome would have been the same; compensation may instead be reduced.",
    summary:
      "The House of Lords held that an employer cannot defend a failure to follow a fair procedure on the basis that proper procedure would have made no difference. Where procedure is defective the dismissal is unfair, but the tribunal may reduce compensation to reflect the chance the employee would have been dismissed anyway (the 'Polkey reduction').",
    treatment: "Good law",
  },
  {
    id: "case-burchell",
    name: "British Home Stores Ltd v Burchell",
    citation: "[1980] ICR 303",
    court: "Employment Appeal Tribunal",
    year: 1980,
    area: "Employment",
    principle:
      "In a misconduct dismissal the employer must have a genuine belief in the misconduct, on reasonable grounds, after a reasonable investigation.",
    summary:
      "The EAT set out the three-stage 'Burchell test' for the fairness of a conduct dismissal. Note that the burden of proof on reasonableness is now neutral under s.98(4) ERA 1996, but the substance of the test continues to be applied.",
    treatment: "Applied",
  },
  {
    id: "case-williams",
    name: "Williams v Compair Maxam Ltd",
    citation: "[1982] ICR 156",
    court: "Employment Appeal Tribunal",
    year: 1982,
    area: "Employment",
    principle:
      "Sets out the principles of a fair redundancy: warning and consultation, objective selection criteria, fair application, and consideration of alternative employment.",
    summary:
      "Guidance on what a reasonable employer will normally do in a redundancy situation — give as much warning as possible, consult, adopt and fairly apply objective selection criteria, and seek to redeploy. Directly relevant where a dismissal is framed as redundancy without consultation.",
    treatment: "Good law",
  },
  {
    id: "case-iceland",
    name: "Iceland Frozen Foods Ltd v Jones",
    citation: "[1983] ICR 17",
    court: "Employment Appeal Tribunal",
    year: 1983,
    area: "Employment",
    principle:
      "Fairness is judged by the 'band of reasonable responses' open to a reasonable employer — the tribunal must not substitute its own view.",
    summary:
      "The classic statement of the band-of-reasonable-responses test for unfair dismissal under what is now s.98(4) ERA 1996. The tribunal asks whether dismissal fell within the range a reasonable employer might have adopted, not whether it would itself have dismissed.",
    treatment: "Applied",
  },
  {
    id: "case-hitt",
    name: "Sainsbury's Supermarkets Ltd v Hitt",
    citation: "[2003] ICR 111",
    court: "Court of Appeal",
    year: 2002,
    area: "Employment",
    principle:
      "The band-of-reasonable-responses test applies to the investigation as well as to the decision to dismiss.",
    summary:
      "The Court of Appeal confirmed that the reasonableness of the employer's investigation is judged by the same band-of-reasonable-responses standard, reinforcing Burchell. Useful when challenging the adequacy of a redundancy or conduct process.",
    treatment: "Good law",
  },
];

export const draftTemplates: DraftTemplate[] = [
  {
    id: "tpl-lba",
    name: "Letter before action",
    description: "Pre-action letter setting out the claim, remedy sought and response window.",
  },
  {
    id: "tpl-attendance",
    name: "Attendance note",
    description: "Structured note of a conference or call, ready for the matter file.",
  },
  {
    id: "tpl-care",
    name: "Client care letter",
    description: "Engagement letter covering scope, costs and regulatory information.",
  },
  {
    id: "tpl-part36",
    name: "Part 36 offer",
    description: "Formal offer to settle under CPR Part 36 with the relevant period stated.",
  },
];
