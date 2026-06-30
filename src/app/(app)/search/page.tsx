import Link from "next/link";
import { Panel, Pill, SectionLabel } from "@/components/ui";
import { searchAll } from "@/data/db";
import { formatLong } from "@/lib/format";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();
  const { matters, clients, documents } = await searchAll(query);
  const total = matters.length + clients.length + documents.length;

  return (
    <div className="mx-auto max-w-5xl px-10 py-12">
      <SectionLabel>Search</SectionLabel>
      <h1 className="mt-3 font-serif text-5xl tracking-tight text-cream-text">
        {query ? <>Results for “{query}”</> : "Search"}
      </h1>

      <form action="/search" method="get" className="mt-6 flex gap-3">
        <input
          name="q"
          defaultValue={query}
          autoFocus
          placeholder="Search matters, clients and documents…"
          className="h-11 flex-1 rounded-sm border border-ink-line bg-ink-panel px-4 text-sm text-cream-text placeholder:text-cream-faint focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold/60"
        />
        <button
          type="submit"
          className="inline-flex h-11 shrink-0 items-center rounded-xs bg-gold px-6 text-sm font-medium text-ink transition-colors hover:bg-gold-deep"
        >
          Search
        </button>
      </form>

      {query && (
        <p className="mt-6 text-sm text-cream-muted">
          {total} {total === 1 ? "result" : "results"}.
        </p>
      )}

      {query && total === 0 && (
        <Panel className="mt-4 px-6 py-12 text-center text-sm text-cream-faint">
          Nothing matched “{query}”.
        </Panel>
      )}

      {matters.length > 0 && (
        <Section label="Matters">
          {matters.map((m) => (
            <Link
              key={m.id}
              href={`/matters/${m.id}`}
              className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-ink-raised/50"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-cream-text">{m.name}</p>
                <p className="mt-1 text-sm text-cream-faint">
                  {m.party} · {m.ref}
                </p>
              </div>
              <Pill tone="neutral">{m.area}</Pill>
            </Link>
          ))}
        </Section>
      )}

      {clients.length > 0 && (
        <Section label="Clients">
          {clients.map((c) => (
            <Link
              key={c.id}
              href={`/clients/${c.id}`}
              className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-ink-raised/50"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-cream-text">{c.name}</p>
                <p className="mt-1 text-sm text-cream-faint">{c.email}</p>
              </div>
              <Pill tone="neutral">{c.type}</Pill>
            </Link>
          ))}
        </Section>
      )}

      {documents.length > 0 && (
        <Section label="Documents">
          {documents.map((d) => (
            <div key={d.id} className="flex items-center gap-4 px-5 py-4">
              <div className="min-w-0 flex-1">
                <p className="truncate text-cream-text">{d.name}</p>
                <p className="mt-1 text-xs text-cream-faint">
                  {d.folder} · {formatLong(d.updatedDate)}
                </p>
              </div>
              {d.storagePath && (
                <a
                  href={`/api/documents/${d.id}`}
                  className="text-sm text-cream-muted transition-colors hover:text-gold-soft"
                >
                  Download
                </a>
              )}
            </div>
          ))}
        </Section>
      )}
    </div>
  );
}

function Section({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-8">
      <SectionLabel>{label}</SectionLabel>
      <Panel className="mt-3 divide-y divide-ink-line">{children}</Panel>
    </div>
  );
}
