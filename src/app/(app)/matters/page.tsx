import Link from "next/link";
import { Panel, Pill, SectionLabel } from "@/components/ui";
import { getClients, getMatters } from "@/data/db";
import { formatLong } from "@/lib/format";

const STATUSES = ["All", "Active", "Awaiting Response", "On Hold", "Closed"];
const AREAS = ["All", "Employment", "Family", "Conveyancing", "Dispute Resolution"];
const fieldCls =
  "h-9 rounded-sm border border-ink-line bg-ink-panel px-3 text-sm text-cream-text placeholder:text-cream-faint focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold/60";

export default async function MattersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; area?: string; q?: string }>;
}) {
  const { status = "All", area = "All", q = "" } = await searchParams;
  const [allMatters, clients] = await Promise.all([getMatters(), getClients()]);
  const nameById = new Map(clients.map((c) => [c.id, c.name]));
  const query = q.trim().toLowerCase();
  const filtered = allMatters.filter((m) => {
    if (status !== "All" && m.status !== status) return false;
    if (area !== "All" && m.area !== area) return false;
    if (query) {
      const hay =
        `${m.name} ${m.ref} ${m.party} ${nameById.get(m.clientId) ?? ""}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });
  const filtering = status !== "All" || area !== "All" || query !== "";

  return (
    <div className="mx-auto max-w-6xl px-10 py-12">
      <div className="flex items-start justify-between gap-6">
        <div>
          <SectionLabel>Workspace</SectionLabel>
          <h1 className="mt-3 font-serif text-5xl tracking-tight text-cream-text">
            Matters
          </h1>
          <p className="mt-3 text-cream-muted">
            {filtering
              ? `${filtered.length} of ${allMatters.length} matters`
              : `${allMatters.length} ${allMatters.length === 1 ? "matter" : "matters"} on the books.`}
          </p>
        </div>
        <Link
          href="/matters/new"
          className="mt-2 inline-flex h-10 shrink-0 items-center rounded-xs bg-gold px-5 text-sm font-medium text-ink transition-colors hover:bg-gold-deep"
        >
          + New matter
        </Link>
      </div>

      {/* Filter bar */}
      <form action="/matters" method="get" className="mt-8 flex flex-wrap items-center gap-3">
        <input
          name="q"
          defaultValue={q}
          placeholder="Filter by name, reference, party or client…"
          className={`${fieldCls} min-w-56 flex-1`}
        />
        <select name="area" defaultValue={area} className={fieldCls} aria-label="Practice area">
          {AREAS.map((a) => (
            <option key={a} value={a}>
              {a === "All" ? "All areas" : a}
            </option>
          ))}
        </select>
        <select name="status" defaultValue={status} className={fieldCls} aria-label="Status">
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s === "All" ? "All statuses" : s}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="inline-flex h-9 items-center rounded-xs bg-gold px-4 text-sm font-medium text-ink transition-colors hover:bg-gold-deep"
        >
          Filter
        </button>
        {filtering && (
          <Link
            href="/matters"
            className="inline-flex h-9 items-center px-2 text-sm text-cream-faint transition-colors hover:text-cream-muted"
          >
            Clear
          </Link>
        )}
      </form>

      <Panel className="mt-6 overflow-hidden">
        <div className="grid grid-cols-[1fr_8rem_10rem_9rem] gap-4 border-b border-ink-line px-5 py-3">
          {["Matter", "Area", "Other party", "Opened"].map((h) => (
            <span key={h} className="label-eyebrow text-cream-faint">
              {h}
            </span>
          ))}
        </div>
        {filtered.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-cream-faint">
            {allMatters.length === 0 ? (
              <>
                No matters yet —{" "}
                <Link href="/matters/new" className="text-gold-soft underline">
                  create your first matter
                </Link>
                .
              </>
            ) : (
              "No matters match these filters."
            )}
          </p>
        ) : (
          <div className="divide-y divide-ink-line">
            {filtered.map((m) => (
              <Link
                key={m.id}
                href={`/matters/${m.id}`}
                className="grid grid-cols-[1fr_8rem_10rem_9rem] items-center gap-4 px-5 py-4 transition-colors hover:bg-ink-raised/50"
              >
                <div className="min-w-0">
                  <p className="flex items-center gap-2 truncate font-medium text-cream-text">
                    {m.name}
                    {m.flagship && <Pill tone="gold">Flagship</Pill>}
                  </p>
                  <p className="mt-1 text-sm text-cream-faint">
                    {nameById.get(m.clientId) ?? "—"} · {m.ref}
                  </p>
                </div>
                <Pill tone="neutral">{m.area}</Pill>
                <span className="truncate text-sm text-cream-muted">{m.party}</span>
                <span className="text-sm text-cream-muted">
                  {formatLong(m.openedDate)}
                </span>
              </Link>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
