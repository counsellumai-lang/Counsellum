// Curated, plain-English summaries of the CPR rules a high-street litigator
// reaches for most (brief §5.5 "CPR quick reference"). Reference content, not
// legal advice — the rules' current text governs (verify on legislation.gov.uk).

export interface CprRule {
  id: string;
  rule: string;
  part: string;
  title: string;
  summary: string;
}

export const CPR_REFERENCE: CprRule[] = [
  {
    id: "cpr-1-1",
    rule: "CPR 1.1",
    part: "Part 1",
    title: "The overriding objective",
    summary:
      "The court must deal with cases justly and at proportionate cost — keeping the parties on an equal footing, saving expense, and acting proportionately to the value, importance and complexity of the matter. The parties are required to help the court further this objective.",
  },
  {
    id: "cpr-3-9",
    rule: "CPR 3.9",
    part: "Part 3",
    title: "Relief from sanctions",
    summary:
      "On an application for relief from a sanction, the court considers all the circumstances, including the need for litigation to be conducted efficiently and at proportionate cost and to enforce compliance with rules and orders. Applied through the three-stage Denton test: how serious the breach is, why it occurred, and all the circumstances.",
  },
  {
    id: "cpr-7-5",
    rule: "CPR 7.5",
    part: "Part 7",
    title: "Service of the claim form",
    summary:
      "The claim form must be served within 4 months after issue (6 months where it is served out of the jurisdiction). The required step to serve must be completed before midnight on the calendar day four months after the date of issue.",
  },
  {
    id: "cpr-7-4",
    rule: "CPR 7.4",
    part: "Part 7",
    title: "Particulars of claim",
    summary:
      "Where not contained in or served with the claim form, particulars of claim must be served within 14 days after service of the claim form — and in any event no later than the latest time for serving the claim form.",
  },
  {
    id: "cpr-10-3",
    rule: "CPR 10.3",
    part: "Part 10",
    title: "Acknowledgment of service",
    summary:
      "A defendant who wishes to dispute the court's jurisdiction, or who cannot file a defence in time, may file an acknowledgment of service within 14 days of service of the particulars of claim. Filing one extends the time for serving the defence.",
  },
  {
    id: "cpr-15-4",
    rule: "CPR 15.4",
    part: "Part 15",
    title: "Period for filing a defence",
    summary:
      "A defence must be filed within 14 days after service of the particulars of claim, or within 28 days if an acknowledgment of service has been filed. The parties may agree a further extension of up to 28 days (CPR 15.5), notifying the court.",
  },
  {
    id: "cpr-26",
    rule: "CPR Part 26",
    part: "Part 26",
    title: "Track allocation",
    summary:
      "Defended claims are allocated to a track: small claims (generally up to £10,000), fast track (up to £25,000), the intermediate track (up to £100,000, introduced October 2023), or the multi-track. The court weighs value, complexity, the number of parties and witnesses, and the remedy sought.",
  },
  {
    id: "cpr-31",
    rule: "CPR Part 31",
    part: "Part 31",
    title: "Disclosure and inspection",
    summary:
      "Standard disclosure requires a party to disclose the documents it relies on, those that adversely affect its own or another party's case, and those that support another party's case, with a continuing duty to search proportionately. (In the Business and Property Courts the Disclosure regime under PD 57AD applies instead.)",
  },
  {
    id: "cpr-35",
    rule: "CPR Part 35",
    part: "Part 35",
    title: "Expert evidence",
    summary:
      "Expert evidence is restricted to what is reasonably required to resolve the proceedings and needs the court's permission. The expert's overriding duty is to the court, overriding any obligation to the party instructing or paying them.",
  },
  {
    id: "cpr-36",
    rule: "CPR Part 36",
    part: "Part 36",
    title: "Offers to settle",
    summary:
      "A self-contained code of settlement offers with costs and interest consequences. The offer must specify a 'relevant period' of not less than 21 days. Failing to beat a claimant's Part 36 offer at trial can expose a defendant to indemnity costs, enhanced interest and an additional amount.",
  },
  {
    id: "cpr-44-3",
    rule: "CPR 44.3",
    part: "Part 44",
    title: "Costs — the general rule",
    summary:
      "The unsuccessful party will usually be ordered to pay the successful party's costs, but the court retains a discretion and considers the parties' conduct and proportionality. On the standard basis, costs must be proportionate and any doubt is resolved in the paying party's favour.",
  },
  {
    id: "pap",
    rule: "Pre-Action Conduct",
    part: "Pre-action",
    title: "Pre-action conduct and protocols",
    summary:
      "Before issuing, parties should exchange concise information (a letter of claim and a response), consider alternative dispute resolution, and try to settle. Unreasonable non-compliance can be penalised in costs. Specific protocols — personal injury, debt, professional negligence and others — set their own steps and timescales.",
  },
];
