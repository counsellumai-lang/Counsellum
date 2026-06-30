// Deterministic, data-driven legal-document generator.
// This is the bulletproof "fallback" the spec requires: the parties and key
// dates are pulled from the seeded matter, so a draft always appears — no live
// model, no network, no spinner stranded in front of the partner. A live model
// could later be swapped in behind generateDraft() without touching the UI.

import type { Client, Matter } from "@/data";
import { formatLong } from "@/lib/format";

export type TemplateId = "lba" | "attendance" | "care" | "part36";

export interface DraftTemplateMeta {
  id: TemplateId;
  name: string;
  blurb: string;
}

export const TEMPLATES: DraftTemplateMeta[] = [
  {
    id: "lba",
    name: "Letter before action",
    blurb: "Pre-action letter setting out the claim, the remedy and a response window.",
  },
  {
    id: "attendance",
    name: "Attendance note",
    blurb: "A structured note of the conference, ready for the matter file.",
  },
  {
    id: "care",
    name: "Client care letter",
    blurb: "Engagement letter covering scope, charges and regulatory information.",
  },
  {
    id: "part36",
    name: "Part 36 offer",
    blurb: "Formal offer to settle, with the relevant period clearly stated.",
  },
];

export interface DraftSection {
  heading?: string;
  paragraphs: string[];
}

export interface DraftDocument {
  kind: "letter" | "note" | "email";
  templateName: string;
  marking?: string;
  ourRef: string;
  date: string;
  recipientLines?: string[];
  subject: string;
  salutation?: string;
  sections: DraftSection[];
  closing?: string;
  signatureLines?: string[];
  headerMeta?: { label: string; value: string }[];
}

/* — The firm — */
export const FIRM = {
  name: "Aldridge & Whitfield LLP",
  descriptor: "Solicitors",
  address: ["14 Lincoln's Inn Fields", "London WC2A 3TH"],
  contact: "DX 142 London Chancery Lane · 020 7946 0040",
  regulated:
    "Authorised and regulated by the Solicitors Regulation Authority (SRA no. 624188).",
  solicitor: "Anna Whitfield",
  solicitorTitle: "Partner",
};

/* — Matter-specific facts. The flagship is richly specified; everything else
     is derived sensibly from the matter fields so any matter still drafts. — */
interface MatterFacts {
  clientRole: string;
  clientAddress: string[];
  counterpartyAddress: string[];
  startDate?: string; // ISO
  terminationDate?: string; // ISO
  acasEndDate?: string; // ISO
  hourlyRate: string;
  estimate: string;
  claim: string; // short description of the claim/remedy
  conferenceDate: string; // ISO
  attendees: string;
  duration: string;
  location: string;
}

// Keyed by matter file reference (stable across the demo→DB migration, where
// matter ids become UUIDs).
const FACTS: Record<string, Partial<MatterFacts>> = {
  "EMP-2026-014": {
    clientRole: "Logistics Operations Manager",
    clientAddress: ["27 Coleridge Avenue", "Reading RG1 5HJ"],
    counterpartyAddress: ["Unit 7 Meridian Park", "Reading RG2 0TG"],
    startDate: "2019-03-04",
    terminationDate: "2026-01-30",
    acasEndDate: "2026-04-28",
    hourlyRate: "£290 plus VAT",
    estimate: "£4,500 to £6,500 plus VAT to the conclusion of early-stage proceedings",
    claim:
      "a basic award, a compensatory award and unpaid notice pay arising from her unfair dismissal",
    conferenceDate: "2026-03-11",
    attendees: "Ms M. Ellison (client); A. Whitfield (Partner)",
    duration: "1 hour 12 minutes",
    location: "Telephone",
  },
};

function factsFor(matter: Matter): MatterFacts {
  const f = FACTS[matter.ref] ?? {};
  return {
    clientRole: f.clientRole ?? "the client",
    clientAddress: f.clientAddress ?? ["[client address]"],
    counterpartyAddress: f.counterpartyAddress ?? ["[address to be confirmed]"],
    startDate: f.startDate,
    terminationDate: f.terminationDate,
    acasEndDate: f.acasEndDate,
    hourlyRate: f.hourlyRate ?? "£275 plus VAT",
    estimate: f.estimate ?? "to be confirmed once the scope of work is settled",
    claim: f.claim ?? `the matter of ${matter.name}`,
    conferenceDate: f.conferenceDate ?? matter.openedDate,
    attendees: f.attendees ?? "The client; A. Whitfield (Partner)",
    duration: f.duration ?? "48 minutes",
    location: f.location ?? "The firm's offices",
  };
}

// Add N days to an ISO date and return a formatted UK date.
function addDays(iso: string, days: number): string {
  const d = new Date(iso);
  d.setDate(d.getDate() + days);
  return formatLong(d.toISOString());
}

interface Ctx {
  matter: Matter;
  client: Client;
  facts: MatterFacts;
  today: string; // ISO of the demo "today"
}

const TODAY = "2026-06-15";

export function generateDraft(
  templateId: TemplateId,
  matter: Matter,
  client: Client,
): DraftDocument {
  const ctx: Ctx = { matter, client, facts: factsFor(matter), today: TODAY };
  switch (templateId) {
    case "lba":
      return letterBeforeAction(ctx);
    case "attendance":
      return attendanceNote(ctx);
    case "care":
      return clientCareLetter(ctx);
    case "part36":
      return part36Offer(ctx);
  }
}

/* — Letter before action — */
function letterBeforeAction({ matter, client, facts, today }: Ctx): DraftDocument {
  const responseBy = addDays(today, 14);
  const isEmployment = matter.area === "Employment";

  const para1 = facts.startDate
    ? `We act for ${client.name}, who was employed by your company as ${article(facts.clientRole)} ${facts.clientRole} from ${formatLong(facts.startDate)} until the termination of her employment with effect from ${formatLong(facts.terminationDate!)}.`
    : `We act for ${client.name} in connection with ${facts.claim}. This letter is sent to you as ${matter.party}.`;

  const para2 = isEmployment
    ? `Our client's employment was terminated purportedly by reason of redundancy following a restructure of your operations division. We are instructed that the dismissal was both procedurally and substantively unfair: there was no meaningful consultation, the selection criteria were neither objective nor fairly applied, and suitable alternative employment was not properly considered.`
    : `We are instructed that ${matter.party} is in breach of its obligations to our client, the particulars of which are set out in the enclosed schedule. Our client has suffered loss as a direct result.`;

  const para3 = facts.acasEndDate
    ? `Early conciliation was commenced through ACAS and the conciliation period concluded on ${formatLong(facts.acasEndDate)}, the relevant certificate having been issued. Our client's claim is accordingly in time.`
    : `Our client has at all times sought to resolve this matter without recourse to litigation.`;

  const para4 = `In the circumstances our client is entitled to ${facts.claim}. We reserve the right to refer the Tribunal, or the Court, to this letter on the question of costs.`;

  const para5 = `This letter is sent in accordance with the relevant pre-action protocol. Unless we receive your proposals for resolution within 14 days of the date of this letter, that is by ${responseBy}, we are instructed to issue proceedings without further notice to you.`;

  const para6 = `We invite you to confirm, by return, whether you are willing to engage in without-prejudice discussions with a view to settlement. We look forward to hearing from you.`;

  return {
    kind: "letter",
    templateName: "Letter before action",
    marking: "PRIVATE & CONFIDENTIAL · LETTER BEFORE CLAIM",
    ourRef: matter.ref,
    date: formatLong(today),
    recipientLines: ["The Directors", matter.party, ...facts.counterpartyAddress],
    subject: `Our client: ${client.name} — ${matter.name}`,
    salutation: "Dear Sirs,",
    sections: [{ paragraphs: [para1, para2, para3, para4, para5, para6] }],
    closing: "Yours faithfully,",
    signatureLines: [FIRM.name],
  };
}

/* — Attendance note — */
function attendanceNote({ matter, client, facts }: Ctx): DraftDocument {
  return {
    kind: "note",
    templateName: "Attendance note",
    ourRef: matter.ref,
    date: formatLong(facts.conferenceDate),
    subject: matter.name,
    headerMeta: [
      { label: "Matter", value: matter.name },
      { label: "Our reference", value: matter.ref },
      { label: "Date", value: formatLong(facts.conferenceDate) },
      { label: "Fee earner", value: `${FIRM.solicitor}, ${FIRM.solicitorTitle}` },
      { label: "Present", value: facts.attendees },
      { label: "Time engaged", value: facts.duration },
      { label: "Location", value: facts.location },
    ],
    sections: [
      {
        heading: "Purpose",
        paragraphs: [
          `To take ${client.name}'s instructions on ${lower(matter.summary)} and to advise on the merits and the steps now open to her.`,
        ],
      },
      {
        heading: "Instructions and background",
        paragraphs: [
          `The client confirmed the background set out in our file. She gave a clear and consistent account and produced the relevant documents, which we reviewed during the conference.`,
          `I explained the legal framework that applies and the matters that a tribunal or court would take into account.`,
        ],
      },
      {
        heading: "Advice given",
        paragraphs: [
          `I advised that, on the information presently available, the client has a properly arguable claim with reasonable prospects of success, subject to disclosure.`,
          `I explained the importance of the applicable time limits and that we would calculate and diarise each key date against the governing rule.`,
        ],
      },
      {
        heading: "Next steps",
        paragraphs: [
          `We will prepare the pre-action correspondence for the client's approval and continue to monitor every deadline on the matter.`,
        ],
      },
      {
        heading: "Time recorded",
        paragraphs: [`${facts.duration}, charged in accordance with our client care letter.`],
      },
    ],
  };
}

/* — Client care letter — */
function clientCareLetter({ matter, client, facts }: Ctx): DraftDocument {
  return {
    kind: "letter",
    templateName: "Client care letter",
    ourRef: matter.ref,
    date: formatLong(TODAY),
    recipientLines: [client.name, ...facts.clientAddress],
    subject: `Your ${lower(matter.area)} matter — our terms of engagement`,
    salutation: `Dear ${honorific(client.name)},`,
    sections: [
      {
        heading: "Thank you for instructing us",
        paragraphs: [
          `Thank you for asking ${FIRM.name} to act for you in connection with ${lower(matter.name)}. This letter, with our enclosed terms of business, sets out the basis on which we will work together.`,
        ],
      },
      {
        heading: "The scope of our work",
        paragraphs: [
          `We will advise you on the merits of your matter, conduct the pre-action correspondence on your behalf and, if necessary, prepare and issue proceedings. We will agree any change to this scope with you before undertaking it.`,
        ],
      },
      {
        heading: "Who will deal with your matter",
        paragraphs: [
          `Your matter will be handled by ${FIRM.solicitor}, ${FIRM.solicitorTitle}, who will be your principal point of contact throughout.`,
        ],
      },
      {
        heading: "Our charges",
        paragraphs: [
          `Our work is charged on a time basis at ${facts.hourlyRate} per hour. We presently estimate our charges at ${facts.estimate}. We will update this estimate as the matter develops and will not exceed it without first discussing it with you.`,
        ],
      },
      {
        heading: "Regulatory information and complaints",
        paragraphs: [
          `${FIRM.regulated} If you are unhappy with any aspect of our service, please raise it with us first. You may also have the right to complain to the Legal Ombudsman.`,
        ],
      },
      {
        heading: "Your agreement",
        paragraphs: [
          `Please sign and return the enclosed copy of this letter to confirm your acceptance of these terms. Please do not hesitate to contact me if anything is unclear.`,
        ],
      },
    ],
    closing: "Yours sincerely,",
    signatureLines: [FIRM.solicitor, FIRM.solicitorTitle, FIRM.name],
  };
}

/* — Part 36 offer — */
function part36Offer({ matter, client, facts, today }: Ctx): DraftDocument {
  const relevantEnd = addDays(today, 21);
  return {
    kind: "letter",
    templateName: "Part 36 offer",
    marking: "WITHOUT PREJUDICE SAVE AS TO COSTS",
    ourRef: matter.ref,
    date: formatLong(today),
    recipientLines: ["The Directors", matter.party, ...facts.counterpartyAddress],
    subject: `${matter.name} — offer to settle pursuant to Part 36 of the Civil Procedure Rules`,
    salutation: "Dear Sirs,",
    sections: [
      {
        paragraphs: [
          `We are instructed by ${client.name}. This letter constitutes a formal offer to settle made pursuant to Part 36 of the Civil Procedure Rules and is intended to have the consequences set out in that Part.`,
          `Our client offers to settle the whole of its claim against your client on the terms that your client pays the sum specified in the schedule to this letter, in full and final settlement, inclusive of interest.`,
          `The relevant period for the purposes of Part 36 is 21 days from the date of this letter, expiring on ${relevantEnd}. If the offer is accepted within the relevant period, your client will be liable for our client's costs in accordance with CPR 36.13.`,
          `Our client reserves the right to bring this offer to the attention of the Court on the question of costs and interest in the event that the matter proceeds to trial.`,
        ],
      },
    ],
    closing: "Yours faithfully,",
    signatureLines: [FIRM.name],
  };
}

/* — small text helpers — */
function lower(s: string): string {
  return s.charAt(0).toLowerCase() + s.slice(1);
}
function article(word: string): string {
  return /^[aeiou]/i.test(word) ? "an" : "a";
}
function honorific(fullName: string): string {
  // Prototype convention: address an individual client by surname.
  const parts = fullName.split(" ");
  const surname = parts[parts.length - 1];
  return `Ms ${surname}`;
}
