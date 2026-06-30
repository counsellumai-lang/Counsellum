// Synchronous, in-memory data access. No DB, no async — never fails on stage.
import {
  activity,
  caseSummaries,
  clients,
  deadlines,
  documents,
  draftTemplates,
  matters,
  notes,
  timeline,
} from "./seed";
import type { Client, Matter } from "./types";

export * from "./types";
export { draftTemplates } from "./seed";

export function getMatters(): Matter[] {
  return matters;
}

export function getMatter(id: string): Matter | undefined {
  return matters.find((m) => m.id === id);
}

export function getFlagshipMatter(): Matter {
  return matters.find((m) => m.flagship) ?? matters[0];
}

export function getClients(): Client[] {
  return clients;
}

export function getClient(id: string): Client | undefined {
  return clients.find((c) => c.id === id);
}

export function getClientName(id: string): string {
  return getClient(id)?.name ?? "Unknown client";
}

export function getMattersForClient(clientId: string): Matter[] {
  return matters.filter((m) => m.clientId === clientId);
}

export function getTimeline(matterId: string) {
  // Timeline events are seeded for the flagship matter only.
  if (matterId !== getFlagshipMatter().id) return [];
  return [...timeline].sort((a, b) => a.date.localeCompare(b.date));
}

export function getDeadlines() {
  return [...deadlines].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

export function getDeadlinesForMatter(matterId: string) {
  return getDeadlines().filter((d) => d.matterId === matterId);
}

export function getUrgentDeadlines() {
  return getDeadlines().filter((d) => d.urgent);
}

export function getDocuments() {
  return documents;
}

export function getDocumentsForMatter(matterId: string) {
  return documents.filter((d) => d.matterId === matterId);
}

export function getActivity(matterId: string) {
  return activity
    .filter((a) => a.matterId === matterId)
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}

export function getNotesForMatter(matterId: string) {
  // Pinned notes first, then most recent.
  return notes
    .filter((n) => n.matterId === matterId)
    .sort((a, b) => {
      if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;
      return b.date.localeCompare(a.date);
    });
}

export function getActiveMatterCount(): number {
  return matters.filter((m) => m.status !== "Closed").length;
}

export function getCaseSummaries() {
  return caseSummaries;
}
