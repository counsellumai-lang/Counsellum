// Client-side export of a generated draft. These genuinely produce a file /
// print output so the demo's "Export to Word / PDF" buttons are believable.

import type { DraftDocument } from "@/lib/drafting";
import { FIRM } from "@/lib/drafting";

const DISCLAIMER =
  "This document was prepared with Counsellum and is a starting point only. " +
  "It does not constitute legal advice and must be reviewed by a qualified " +
  "solicitor before it is sent or relied upon.";

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// Build a self-contained, print-ready HTML document. Used for both the Word
// blob and the PDF print window so the output matches the on-screen letter.
export function draftToHtml(doc: DraftDocument): string {
  const head =
    doc.kind === "email"
      ? ""
      : `
    <div style="text-align:center;border-bottom:1px solid #d8d2c4;padding-bottom:18px;">
      <div style="font-family:Georgia,'Times New Roman',serif;font-size:24px;letter-spacing:-0.3px;">${esc(
        FIRM.name,
      )}</div>
      <div style="font-size:10px;letter-spacing:3px;text-transform:uppercase;color:#6b6453;margin-top:4px;">${esc(
        FIRM.descriptor,
      )}</div>
      <div style="font-size:11px;color:#6b6453;margin-top:6px;">${esc(
        FIRM.address.join(", "),
      )} &middot; ${esc(FIRM.contact)}</div>
    </div>`;

  let body = "";

  if (doc.kind === "email") {
    body += `<div style="border-bottom:1px solid #d8d2c4;padding-bottom:12px;font-size:12px;color:#555;">`;
    body += `<div><strong>From:</strong> ${esc(FIRM.solicitor)}, ${esc(FIRM.name)}</div>`;
    if (doc.recipientLines?.length)
      body += `<div><strong>To:</strong> ${esc(doc.recipientLines.join(", "))}</div>`;
    body += `<div><strong>Subject:</strong> ${esc(doc.subject)}</div></div>`;
    if (doc.marking)
      body += `<p style="margin-top:16px;font-family:monospace;font-size:12px;font-weight:600;text-transform:uppercase;">${esc(
        doc.marking,
      )}</p>`;
    if (doc.salutation) body += `<p style="margin-top:18px;">${esc(doc.salutation)}</p>`;
    for (const s of doc.sections)
      for (const p of s.paragraphs)
        body += `<p style="margin:0 0 12px;">${esc(p)}</p>`;
    if (doc.closing) body += `<p style="margin-top:18px;">${esc(doc.closing)}</p>`;
    if (doc.signatureLines)
      body += `<div style="margin-top:8px;">${doc.signatureLines
        .map((l, i) => (i === 0 ? `<strong>${esc(l)}</strong>` : esc(l)))
        .join("<br/>")}</div>`;
  } else if (doc.kind === "note") {
    body += `<h2 style="text-align:center;font-family:monospace;letter-spacing:6px;text-transform:uppercase;font-size:14px;margin:26px 0 18px;">Attendance Note</h2>`;
    if (doc.headerMeta) {
      body += `<table style="width:100%;border-top:1px solid #d8d2c4;border-bottom:1px solid #d8d2c4;border-collapse:collapse;margin-bottom:22px;">`;
      for (const m of doc.headerMeta) {
        body += `<tr>
          <td style="padding:5px 12px 5px 0;font-family:monospace;font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#6b6453;width:150px;vertical-align:top;">${esc(
            m.label,
          )}</td>
          <td style="padding:5px 0;vertical-align:top;">${esc(m.value)}</td>
        </tr>`;
      }
      body += `</table>`;
    }
    for (const s of doc.sections) {
      if (s.heading)
        body += `<h3 style="margin:18px 0 4px;font-size:15px;">${esc(s.heading)}</h3>`;
      for (const p of s.paragraphs)
        body += `<p style="margin:0 0 10px;text-align:justify;">${esc(p)}</p>`;
    }
  } else {
    body += `<div style="display:flex;justify-content:space-between;font-size:12px;color:#555;margin-top:26px;">
      <span>Our ref: ${esc(doc.ourRef)}</span><span>${esc(doc.date)}</span></div>`;
    if (doc.recipientLines)
      body += `<div style="margin-top:26px;">${doc.recipientLines
        .map((l) => esc(l))
        .join("<br/>")}</div>`;
    if (doc.marking)
      body += `<p style="margin-top:26px;font-family:monospace;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:1px;">${esc(
        doc.marking,
      )}</p>`;
    if (doc.salutation) body += `<p style="margin-top:22px;">${esc(doc.salutation)}</p>`;
    body += `<p style="margin-top:16px;font-weight:600;text-decoration:underline;">${esc(
      doc.subject,
    )}</p>`;
    for (const s of doc.sections)
      for (const p of s.paragraphs)
        body += `<p style="margin:0 0 14px;text-align:justify;">${esc(p)}</p>`;
    if (doc.closing) body += `<p style="margin-top:28px;">${esc(doc.closing)}</p>`;
    if (doc.signatureLines)
      body += `<div style="margin-top:52px;">${doc.signatureLines
        .map((l, i) =>
          i === 0 ? `<strong>${esc(l)}</strong>` : esc(l),
        )
        .join("<br/>")}</div>`;
  }

  const footer = `<div style="margin-top:46px;border-top:1px solid #d8d2c4;padding-top:12px;font-size:10px;color:#8a8473;font-style:italic;">${esc(
    DISCLAIMER,
  )}</div>`;

  return `<!doctype html><html><head><meta charset="utf-8"/>
    <title>${esc(doc.templateName)} — ${esc(doc.ourRef)}</title></head>
    <body style="font-family:Georgia,'Times New Roman',serif;color:#1a1813;font-size:15px;line-height:1.65;max-width:680px;margin:40px auto;padding:0 24px;">
    ${head}${body}${footer}
    </body></html>`;
}

export function filenameFor(doc: DraftDocument): string {
  return `${doc.templateName} - ${doc.ourRef}`.replace(/[^a-z0-9 \-]/gi, "");
}

// Download as a Word-openable .doc (HTML-based, which Word reads natively).
export function exportWord(doc: DraftDocument) {
  const html = draftToHtml(doc);
  const blob = new Blob(["﻿", html], {
    type: "application/msword;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filenameFor(doc)}.doc`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// Print to PDF via a hidden iframe (avoids pop-up blockers).
export function printPdf(doc: DraftDocument) {
  const html = draftToHtml(doc);
  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  document.body.appendChild(iframe);

  const win = iframe.contentWindow;
  if (!win) return;
  win.document.open();
  win.document.write(html);
  win.document.close();

  const cleanup = () => setTimeout(() => iframe.remove(), 1000);
  win.onafterprint = cleanup;
  // Give the iframe a tick to lay out before printing.
  setTimeout(() => {
    win.focus();
    win.print();
    cleanup();
  }, 250);
}
