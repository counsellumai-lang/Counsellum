import "server-only";
import { createUserSupabase } from "@/lib/supabase/server";
import type { DraftDocument } from "@/lib/drafting";
import type {
  ActivityEntry,
  Client,
  Deadline,
  DocumentItem,
  Matter,
  MatterNote,
  TimelineEvent,
} from "./types";

// Async, Supabase-backed data access. Every query runs through the user client,
// which forwards the Clerk session token, so RLS scopes results to the caller's
// firm automatically — no firm_id filtering needed in app code. All accessors
// fail soft (return empty/null) so a transient DB issue never 500s a page.

/* eslint-disable @typescript-eslint/no-explicit-any */

// Ensure the signed-in user has a firm (creates one on first sign-in). Call once
// per request from the app layout. Returns the firm id, or null if unavailable.
export async function ensureFirm(name = ""): Promise<string | null> {
  try {
    const sb = createUserSupabase();
    const { data, error } = await sb.rpc("ensure_personal_firm", { p_name: name });
    if (error) return null;
    return (data as string) ?? null;
  } catch {
    return null;
  }
}

/* — row → type mappers — */
function toMatter(r: any): Matter {
  return {
    id: r.id,
    ref: r.ref,
    name: r.name,
    area: r.area,
    status: r.status,
    party: r.party ?? "",
    clientId: r.client_id ?? "",
    openedDate: r.opened_date,
    summary: r.summary ?? "",
    flagship: r.flagship ?? false,
  };
}
function toClient(r: any): Client {
  return {
    id: r.id,
    name: r.name,
    type: r.type,
    email: r.email ?? "",
    phone: r.phone ?? "",
    since: r.since,
  };
}
function toDeadline(r: any): Deadline {
  return {
    id: r.id,
    matterId: r.matter_id,
    title: r.title,
    dueDate: r.due_date,
    cprRule: r.cpr_rule ?? "",
    derivedFrom: r.derived_from ?? "",
    verified: r.verified ?? false,
    urgent: r.urgent ?? false,
  };
}
function toDocument(r: any): DocumentItem {
  return {
    id: r.id,
    matterId: r.matter_id ?? "",
    name: r.name,
    type: r.type,
    folder: r.folder,
    updatedDate: r.updated_date,
    aiFiled: r.ai_filed ?? false,
    sizeKb: r.size_kb ?? 0,
    storagePath: r.storage_path ?? undefined,
  };
}
function toActivity(r: any): ActivityEntry {
  return {
    id: r.id,
    matterId: r.matter_id ?? "",
    timestamp: r.created_at,
    actor: r.actor,
    action: r.action,
  };
}
function toNote(r: any): MatterNote {
  return {
    id: r.id,
    matterId: r.matter_id,
    date: r.created_at,
    author: r.author,
    title: r.title,
    body: r.body ?? "",
    pinned: r.pinned ?? false,
  };
}

/* — Matters — */
export async function getMatters(): Promise<Matter[]> {
  try {
    const sb = createUserSupabase();
    const { data } = await sb.from("matters").select("*").order("created_at", { ascending: true });
    return (data ?? []).map(toMatter);
  } catch {
    return [];
  }
}

export async function getMatter(id: string): Promise<Matter | null> {
  try {
    const sb = createUserSupabase();
    const { data } = await sb.from("matters").select("*").eq("id", id).maybeSingle();
    return data ? toMatter(data) : null;
  } catch {
    return null;
  }
}

export async function getFlagshipMatter(): Promise<Matter | null> {
  try {
    const sb = createUserSupabase();
    const { data: flag } = await sb
      .from("matters")
      .select("*")
      .eq("flagship", true)
      .limit(1)
      .maybeSingle();
    if (flag) return toMatter(flag);
    // No flagship — fall back to the most recent matter, if any.
    const { data } = await sb
      .from("matters")
      .select("*")
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();
    return data ? toMatter(data) : null;
  } catch {
    return null;
  }
}

export async function getMattersForClient(clientId: string): Promise<Matter[]> {
  try {
    const sb = createUserSupabase();
    const { data } = await sb
      .from("matters")
      .select("*")
      .eq("client_id", clientId)
      .order("created_at", { ascending: true });
    return (data ?? []).map(toMatter);
  } catch {
    return [];
  }
}

export async function getActiveMatterCount(): Promise<number> {
  try {
    const sb = createUserSupabase();
    const { count } = await sb
      .from("matters")
      .select("*", { count: "exact", head: true })
      .neq("status", "Closed");
    return count ?? 0;
  } catch {
    return 0;
  }
}

/* — Search (matters, clients, documents) — */
export interface SearchResults {
  matters: Matter[];
  clients: Client[];
  documents: DocumentItem[];
}

export async function searchAll(query: string): Promise<SearchResults> {
  const q = query.trim().replace(/[%,()]/g, " ").trim();
  if (!q) return { matters: [], clients: [], documents: [] };
  const like = `%${q}%`;
  try {
    const sb = createUserSupabase();
    const [m, c, d] = await Promise.all([
      sb
        .from("matters")
        .select("*")
        .or(`name.ilike.${like},ref.ilike.${like},party.ilike.${like}`)
        .limit(20),
      sb
        .from("clients")
        .select("*")
        .or(`name.ilike.${like},email.ilike.${like}`)
        .limit(20),
      sb.from("documents").select("*").ilike("name", like).limit(20),
    ]);
    return {
      matters: (m.data ?? []).map(toMatter),
      clients: (c.data ?? []).map(toClient),
      documents: (d.data ?? []).map(toDocument),
    };
  } catch {
    return { matters: [], clients: [], documents: [] };
  }
}

/* — Clients — */
export async function getClients(): Promise<Client[]> {
  try {
    const sb = createUserSupabase();
    const { data } = await sb.from("clients").select("*").order("created_at", { ascending: true });
    return (data ?? []).map(toClient);
  } catch {
    return [];
  }
}

export async function getClient(id: string): Promise<Client | null> {
  try {
    const sb = createUserSupabase();
    const { data } = await sb.from("clients").select("*").eq("id", id).maybeSingle();
    return data ? toClient(data) : null;
  } catch {
    return null;
  }
}

/* — Deadlines — */
export async function getDeadlines(): Promise<Deadline[]> {
  try {
    const sb = createUserSupabase();
    const { data } = await sb.from("deadlines").select("*").order("due_date", { ascending: true });
    return (data ?? []).map(toDeadline);
  } catch {
    return [];
  }
}

export async function getDeadlinesForMatter(matterId: string): Promise<Deadline[]> {
  try {
    const sb = createUserSupabase();
    const { data } = await sb
      .from("deadlines")
      .select("*")
      .eq("matter_id", matterId)
      .order("due_date", { ascending: true });
    return (data ?? []).map(toDeadline);
  } catch {
    return [];
  }
}

export async function getUrgentDeadlines(): Promise<Deadline[]> {
  try {
    const sb = createUserSupabase();
    const { data } = await sb
      .from("deadlines")
      .select("*")
      .eq("urgent", true)
      .order("due_date", { ascending: true });
    return (data ?? []).map(toDeadline);
  } catch {
    return [];
  }
}

/* — Documents — */
export async function getDocuments(): Promise<DocumentItem[]> {
  try {
    const sb = createUserSupabase();
    const { data } = await sb.from("documents").select("*").order("created_at", { ascending: false });
    return (data ?? []).map(toDocument);
  } catch {
    return [];
  }
}

export async function getDocumentsForMatter(matterId: string): Promise<DocumentItem[]> {
  try {
    const sb = createUserSupabase();
    const { data } = await sb
      .from("documents")
      .select("*")
      .eq("matter_id", matterId)
      .order("created_at", { ascending: false });
    return (data ?? []).map(toDocument);
  } catch {
    return [];
  }
}

/* — Activity — */
export async function getActivity(matterId: string): Promise<ActivityEntry[]> {
  try {
    const sb = createUserSupabase();
    const { data } = await sb
      .from("activity_log")
      .select("*")
      .eq("matter_id", matterId)
      .order("created_at", { ascending: false });
    return (data ?? []).map(toActivity);
  } catch {
    return [];
  }
}

/* — Notes — */
export async function getNotesForMatter(matterId: string): Promise<MatterNote[]> {
  try {
    const sb = createUserSupabase();
    const { data } = await sb
      .from("notes")
      .select("*")
      .eq("matter_id", matterId)
      .order("pinned", { ascending: false })
      .order("created_at", { ascending: false });
    return (data ?? []).map(toNote);
  } catch {
    return [];
  }
}

/* — Timeline (derived — there is no timeline table) — */
// Build the matter timeline strip from the matter's opening and its deadlines.
export async function getTimeline(matterId: string): Promise<TimelineEvent[]> {
  try {
    const sb = createUserSupabase();
    const [{ data: matter }, { data: deadlines }] = await Promise.all([
      sb.from("matters").select("opened_date").eq("id", matterId).maybeSingle(),
      sb.from("deadlines").select("*").eq("matter_id", matterId),
    ]);
    const events: TimelineEvent[] = [];
    if (matter?.opened_date) {
      events.push({
        id: `open-${matterId}`,
        date: matter.opened_date,
        label: "Matter opened",
        kind: "opened",
      });
    }
    for (const d of deadlines ?? []) {
      events.push({
        id: `dl-${d.id}`,
        date: d.due_date,
        label: d.title,
        kind: "deadline",
      });
    }
    return events.sort((a, b) => a.date.localeCompare(b.date));
  } catch {
    return [];
  }
}

/* — Draft history (ai_sessions) — */
export interface DraftSession {
  id: string;
  createdAt: string;
  template: string;
  tone: string;
  prompt: string;
  matterName: string | null;
  matterId: string | null;
  doc: DraftDocument;
}

export async function getDraftSessions(): Promise<DraftSession[]> {
  try {
    const sb = createUserSupabase();
    const { data } = await sb
      .from("ai_sessions")
      .select(
        "id, created_at, template, tone, prompt, matter_id, response, matter:matters(name)",
      )
      .order("created_at", { ascending: false })
      .limit(20);
    return (data ?? [])
      .filter((r: any) => r.response) // only rows that stored a document
      .map((r: any) => ({
        id: r.id,
        createdAt: r.created_at,
        template: r.template ?? "Draft",
        tone: r.tone ?? "",
        prompt: r.prompt ?? "",
        matterName: r.matter?.name ?? null,
        matterId: r.matter_id ?? null,
        doc: r.response as DraftDocument,
      }));
  } catch {
    return [];
  }
}
