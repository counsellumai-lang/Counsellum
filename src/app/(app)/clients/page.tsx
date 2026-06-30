import Link from "next/link";
import { Panel, Pill, SectionLabel } from "@/components/ui";
import { getClients, getMatters } from "@/data/db";
import { formatLong } from "@/lib/format";

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const [allClients, matters] = await Promise.all([getClients(), getMatters()]);
  const countByClient = new Map<string, number>();
  for (const m of matters) {
    countByClient.set(m.clientId, (countByClient.get(m.clientId) ?? 0) + 1);
  }
  const query = q.trim().toLowerCase();
  const clients = query
    ? allClients.filter((c) =>
        `${c.name} ${c.email}`.toLowerCase().includes(query),
      )
    : allClients;

  return (
    <div className="mx-auto max-w-6xl px-10 py-12">
      <div className="flex items-start justify-between gap-6">
        <div>
          <SectionLabel>Workspace</SectionLabel>
          <h1 className="mt-3 font-serif text-5xl tracking-tight text-cream-text">
            Clients
          </h1>
          <p className="mt-3 text-cream-muted">
            Matters belong to clients. {allClients.length} on the books.
          </p>
        </div>
        <Link
          href="/clients/new"
          className="mt-2 inline-flex h-10 shrink-0 items-center rounded-xs bg-gold px-5 text-sm font-medium text-ink transition-colors hover:bg-gold-deep"
        >
          + New client
        </Link>
      </div>

      <form action="/clients" method="get" className="mt-8 flex gap-3">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search clients by name or email…"
          className="h-9 min-w-56 flex-1 rounded-sm border border-ink-line bg-ink-panel px-3 text-sm text-cream-text placeholder:text-cream-faint focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold/60"
        />
        <button
          type="submit"
          className="inline-flex h-9 items-center rounded-xs bg-gold px-4 text-sm font-medium text-ink transition-colors hover:bg-gold-deep"
        >
          Search
        </button>
        {query && (
          <Link
            href="/clients"
            className="inline-flex h-9 items-center px-2 text-sm text-cream-faint transition-colors hover:text-cream-muted"
          >
            Clear
          </Link>
        )}
      </form>

      {clients.length === 0 ? (
        <Panel className="mt-6 px-6 py-12 text-center text-sm text-cream-faint">
          {allClients.length === 0 ? (
            <>
              No clients yet —{" "}
              <Link href="/clients/new" className="text-gold-soft underline">
                add your first client
              </Link>
              .
            </>
          ) : (
            "No clients match your search."
          )}
        </Panel>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-5">
          {clients.map((c) => {
            const matterCount = countByClient.get(c.id) ?? 0;
            return (
              <Link key={c.id} href={`/clients/${c.id}`}>
                <Panel className="p-6 transition-colors hover:border-gold/40">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-serif text-xl text-cream-text">{c.name}</p>
                      <p className="mt-1 text-sm text-cream-faint">{c.email}</p>
                    </div>
                    <Pill tone="neutral">{c.type}</Pill>
                  </div>
                  <div className="mt-5 flex items-center gap-6 text-sm text-cream-muted">
                    <span>
                      <span className="text-cream-text">{matterCount}</span>{" "}
                      {matterCount === 1 ? "matter" : "matters"}
                    </span>
                    <span>Client since {formatLong(c.since)}</span>
                  </div>
                </Panel>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
