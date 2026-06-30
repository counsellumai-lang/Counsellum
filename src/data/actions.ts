"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { currentUser } from "@clerk/nextjs/server";
import {
  createUserSupabase,
  createAdminSupabase,
  DOCUMENTS_BUCKET,
} from "@/lib/supabase/server";
import { ensureFirm } from "@/data/db";
import { draftToHtml, filenameFor } from "@/lib/exportDoc";
import type { DraftDocument } from "@/lib/drafting";
import { computeDeadlines } from "@/lib/cprCalculator";

// Write operations. Every insert sets firm_id to the caller's firm; RLS WITH
// CHECK guarantees a firm can only write its own rows.

async function firmId(): Promise<string> {
  const id = await ensureFirm();
  if (!id) throw new Error("No firm for current user");
  return id;
}

async function actorName(): Promise<string> {
  try {
    const u = await currentUser();
    const name = [u?.firstName, u?.lastName].filter(Boolean).join(" ").trim();
    return name || u?.emailAddresses?.[0]?.emailAddress || "A fee earner";
  } catch {
    return "A fee earner";
  }
}

const AREA_PREFIX: Record<string, string> = {
  Employment: "EMP",
  Family: "FAM",
  Conveyancing: "CON",
  "Dispute Resolution": "DR",
};

function str(fd: FormData, key: string): string {
  return (fd.get(key) ?? "").toString().trim();
}

/* — Clients — */
export async function createClientAction(fd: FormData) {
  const name = str(fd, "name");
  if (!name) return;
  const sb = createUserSupabase();
  await sb.from("clients").insert({
    firm_id: await firmId(),
    name,
    type: str(fd, "type") === "Company" ? "Company" : "Individual",
    email: str(fd, "email") || null,
    phone: str(fd, "phone") || null,
  });
  revalidatePath("/clients");
  redirect("/clients");
}

/* — Matters — */
export async function createMatterAction(fd: FormData) {
  const name = str(fd, "name");
  const clientId = str(fd, "clientId");
  if (!name || !clientId) return;

  const area = str(fd, "area") || "Dispute Resolution";
  const prefix = AREA_PREFIX[area] ?? "MAT";
  const year = new Date().getFullYear();
  const ref =
    str(fd, "ref") ||
    `${prefix}-${year}-${String(Math.floor(Math.random() * 900) + 100)}`;

  const fid = await firmId();
  const sb = createUserSupabase();
  const { data, error } = await sb
    .from("matters")
    .insert({
      firm_id: fid,
      client_id: clientId,
      name,
      ref,
      area,
      status: str(fd, "status") || "Active",
      party: str(fd, "party") || null,
      opened_date: str(fd, "openedDate") || new Date().toISOString().slice(0, 10),
      summary: str(fd, "summary") || null,
    })
    .select("id")
    .single();

  if (error || !data) return;

  await sb.from("activity_log").insert({
    firm_id: fid,
    matter_id: data.id,
    actor: await actorName(),
    action: "Opened the matter",
  });

  revalidatePath("/matters");
  redirect(`/matters/${data.id}`);
}

export async function updateMatterStatusAction(fd: FormData) {
  const matterId = str(fd, "matterId");
  const status = str(fd, "status");
  if (!matterId || !status) return;
  const sb = createUserSupabase();
  await sb.from("matters").update({ status }).eq("id", matterId);
  await sb.from("activity_log").insert({
    firm_id: await firmId(),
    matter_id: matterId,
    actor: await actorName(),
    action: `Changed status to ${status}`,
  });
  revalidatePath(`/matters/${matterId}`);
}

/* — Notes — */
export async function createNoteAction(fd: FormData) {
  const matterId = str(fd, "matterId");
  const title = str(fd, "title");
  const body = str(fd, "body");
  if (!matterId || !title) return;
  const fid = await firmId();
  const sb = createUserSupabase();
  await sb.from("notes").insert({
    firm_id: fid,
    matter_id: matterId,
    author: await actorName(),
    title,
    body,
    pinned: str(fd, "pinned") === "on",
  });
  await sb.from("activity_log").insert({
    firm_id: fid,
    matter_id: matterId,
    actor: await actorName(),
    action: `Added a note — ${title}`,
  });
  revalidatePath(`/matters/${matterId}`);
}

/* — Deadlines — */
export async function createDeadlineAction(fd: FormData) {
  const matterId = str(fd, "matterId");
  const title = str(fd, "title");
  const dueDate = str(fd, "dueDate");
  if (!matterId || !title || !dueDate) return;
  const fid = await firmId();
  const sb = createUserSupabase();
  await sb.from("deadlines").insert({
    firm_id: fid,
    matter_id: matterId,
    title,
    due_date: dueDate,
    cpr_rule: str(fd, "cprRule") || null,
    derived_from: str(fd, "derivedFrom") || null,
    urgent: str(fd, "urgent") === "on",
    verified: false,
  });
  await sb.from("activity_log").insert({
    firm_id: fid,
    matter_id: matterId,
    actor: await actorName(),
    action: `Added a key date — ${title}`,
  });
  revalidatePath(`/matters/${matterId}`);
}

// CPR deadline calculator: derive the dependent deadlines from a key date and
// file them to the matter, each with the rule that produced it.
export async function generateDeadlinesAction(fd: FormData) {
  const matterId = str(fd, "matterId");
  const triggerId = str(fd, "triggerId");
  const date = str(fd, "date");
  if (!matterId || !triggerId || !date) return;

  const derived = computeDeadlines(triggerId, date);
  if (derived.length === 0) return;

  const fid = await firmId();
  const sb = createUserSupabase();
  const now = Date.now();
  const rows = derived.map((d) => ({
    firm_id: fid,
    matter_id: matterId,
    title: d.title,
    due_date: d.dueDate,
    cpr_rule: d.cprRule,
    derived_from: d.derivedFrom,
    verified: false,
    urgent: new Date(d.dueDate).getTime() - now < 14 * 86_400_000,
  }));
  await sb.from("deadlines").insert(rows);
  await sb.from("activity_log").insert({
    firm_id: fid,
    matter_id: matterId,
    actor: await actorName(),
    action: `Calculated ${rows.length} deadline${rows.length === 1 ? "" : "s"} from a key date`,
  });
  revalidatePath(`/matters/${matterId}`);
}

/* — Documents (upload to Supabase Storage) — */
export async function createDocumentAction(fd: FormData) {
  const matterId = str(fd, "matterId");
  const file = fd.get("file");
  if (!(file instanceof File) || file.size === 0) return;

  const fid = await firmId();
  const folder = str(fd, "folder") || "Correspondence";
  const docType = str(fd, "type") || "Letter";
  const safeName = file.name.replace(/[^\w.\- ]+/g, "_");
  const path = `${fid}/${matterId || "unfiled"}/${Date.now()}-${safeName}`;

  // Storage write uses the service-role client (storage RLS isn't configured);
  // the path is scoped to the firm, and only authenticated users reach here.
  const admin = createAdminSupabase();
  const buf = Buffer.from(await file.arrayBuffer());
  const { error: upErr } = await admin.storage
    .from(DOCUMENTS_BUCKET)
    .upload(path, buf, {
      contentType: file.type || "application/octet-stream",
      upsert: false,
    });
  if (upErr) return; // bucket missing / storage error → no-op

  const sb = createUserSupabase();
  await sb.from("documents").insert({
    firm_id: fid,
    matter_id: matterId || null,
    name: file.name,
    type: docType,
    folder,
    storage_path: path,
    size_kb: Math.max(1, Math.round(file.size / 1024)),
    ai_filed: false,
  });
  await sb.from("activity_log").insert({
    firm_id: fid,
    matter_id: matterId || null,
    actor: await actorName(),
    action: `Uploaded ${file.name}`,
  });
  revalidatePath(matterId ? `/matters/${matterId}` : "/documents");
}

// Save a generated draft to the matter's documents (the brief's "AI-generated
// filing"). Renders the draft to a Word-openable .doc, files it to Storage, and
// records it as an AI-filed document.
export async function saveDraftToMatterAction(
  matterId: string,
  draft: DraftDocument,
) {
  if (!matterId || !draft) return;
  const fid = await firmId();
  const html = draftToHtml(draft);
  const name = `${filenameFor(draft)}.doc`;
  const safe = name.replace(/[^\w.\- ]+/g, "_");
  const path = `${fid}/${matterId}/${Date.now()}-${safe}`;

  const admin = createAdminSupabase();
  const { error: upErr } = await admin.storage
    .from(DOCUMENTS_BUCKET)
    .upload(path, Buffer.from("﻿" + html, "utf8"), {
      contentType: "application/msword",
      upsert: false,
    });

  const sb = createUserSupabase();
  await sb.from("documents").insert({
    firm_id: fid,
    matter_id: matterId,
    name,
    type: draft.kind === "note" ? "Note" : "Letter",
    folder: draft.kind === "note" ? "Attendance Notes" : "Correspondence",
    storage_path: upErr ? null : path,
    size_kb: Math.max(1, Math.round(html.length / 1024)),
    ai_filed: true,
  });
  await sb.from("activity_log").insert({
    firm_id: fid,
    matter_id: matterId,
    actor: await actorName(),
    action: `Filed ${draft.templateName} to the matter`,
  });
  revalidatePath(`/matters/${matterId}`);
}
