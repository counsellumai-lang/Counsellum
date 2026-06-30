import Link from "next/link";
import { AccuracyBadge, Hairline, Panel, Pill, SectionLabel } from "@/components/ui";
import {
  getClients,
  getDocuments,
  getMatters,
  getUrgentDeadlines,
} from "@/data/db";
import { getCprStatus } from "@/lib/cpr";
import { dueLabel, formatLong } from "@/lib/format";

export default async function DashboardPage() {
  const [matters, urgent, documents, clients, cpr] = await Promise.all([
    getMatters(),
    getUrgentDeadlines(),
    getDocuments(),
    getClients(),
    getCprStatus(),
  ]);

  const nameById = new Map(clients.map((c) => [c.id, c.name]));
  const activeMatters = matters.filter((m) => m.status !== "Closed").length;
  const flagship = matters.find((m) => m.flagship) ?? matters[0];
  const draftHref = flagship ? `/matters/${flagship.id}?tab=drafting` : "/matters";

  const stats = [
    { label: "Active matters", value: activeMatters },
    { label: "Urgent deadlines", value: urgent.length },
    { label: "Documents", value: documents.length },
    { label: "Clients", value: clients.length },
  ];

  return (
    <div className="mx-auto max-w-6xl px-10 py-12">
      {/* Greeting — restrained and operational */}
      <SectionLabel>{formatLong("2026-06-15")}</SectionLabel>
      <h1 className="mt-3 font-serif text-5xl tracking-tight text-cream-text">
        Good morning.
      </h1>
      <p className="mt-3 text-cream-muted">
        {activeMatters} active {activeMatters === 1 ? "matter" : "matters"};{" "}
        {urgent.length} urgent {urgent.length === 1 ? "deadline" : "deadlines"} to
        keep an eye on.
      </p>

      {/* Stats */}
      <div className="mt-10 grid grid-cols-4 gap-px overflow-hidden rounded-md border border-ink-line bg-ink-line">
        {stats.map((s) => (
          <div key={s.label} className="bg-ink-panel px-6 py-7">
            <p className="font-serif text-4xl text-cream-text">{s.value}</p>
            <p className="mt-2 label-eyebrow text-cream-faint">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid grid-cols-3 gap-8">
        {/* Active matters */}
        <section className="col-span-2">
          <div className="flex items-baseline justify-between">
            <h2 className="font-serif text-2xl text-cream-text">Active matters</h2>
            <Link
              href="/matters"
              className="text-sm text-cream-muted transition-colors hover:text-gold-soft"
            >
              View all →
            </Link>
          </div>
          <Panel className="mt-4 divide-y divide-ink-line">
            {matters.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-cream-faint">
                No matters yet —{" "}
                <Link href="/matters/new" className="text-gold-soft underline">
                  create your first matter
                </Link>
                .
              </p>
            ) : (
              matters.map((m) => (
                <Link
                  key={m.id}
                  href={`/matters/${m.id}`}
                  className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-ink-raised/50"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-cream-text">{m.name}</p>
                    <p className="mt-1 text-sm text-cream-faint">
                      {nameById.get(m.clientId) ?? "—"} · {m.ref}
                    </p>
                  </div>
                  <Pill tone={m.flagship ? "gold" : "neutral"}>{m.area}</Pill>
                  <span className="w-36 text-right text-sm text-cream-muted">
                    {m.status}
                  </span>
                </Link>
              ))
            )}
          </Panel>
        </section>

        {/* Urgent deadlines + quick draft */}
        <section className="space-y-8">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl text-cream-text">Deadlines</h2>
              <AccuracyBadge status={cpr} />
            </div>
            <Panel className="mt-4 p-5">
              {urgent.length === 0 ? (
                <p className="text-sm text-cream-faint">No urgent deadlines.</p>
              ) : (
                <ul className="space-y-4">
                  {urgent.map((d) => (
                    <li key={d.id}>
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-medium text-cream-text">
                          {d.title}
                        </p>
                        <Pill tone="urgent">{dueLabel(d.dueDate)}</Pill>
                      </div>
                      <p className="mt-1.5 font-mono text-xs text-cream-faint">
                        {d.cprRule}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>

          {/* Quick draft */}
          <Panel raised className="p-5">
            <SectionLabel>The aha moment</SectionLabel>
            <p className="mt-3 font-serif text-xl leading-snug text-cream-text">
              Draft a letter with the parties already filled in.
            </p>
            <Hairline className="my-4" />
            <Link
              href={draftHref}
              className="inline-flex h-10 w-full items-center justify-center rounded-xs bg-gold text-sm font-medium text-ink transition-colors hover:bg-gold-deep"
            >
              Start a draft
            </Link>
          </Panel>
        </section>
      </div>
    </div>
  );
}
