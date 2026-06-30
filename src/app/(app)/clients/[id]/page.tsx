import Link from "next/link";
import { notFound } from "next/navigation";
import { Panel, Pill, SectionLabel } from "@/components/ui";
import { getClient, getMattersForClient } from "@/data/db";
import { formatLong } from "@/lib/format";

export default async function ClientProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const client = await getClient(id);
  if (!client) notFound();

  const matters = await getMattersForClient(client.id);
  const contact = [
    ["Email", client.email],
    ["Telephone", client.phone],
    ["Client type", client.type],
    ["Client since", formatLong(client.since)],
  ];

  return (
    <div className="mx-auto max-w-5xl px-10 py-10">
      <Link
        href="/clients"
        className="text-sm text-cream-faint transition-colors hover:text-cream-muted"
      >
        ← Clients
      </Link>

      <div className="mt-5 flex items-center gap-5">
        <span className="flex size-16 items-center justify-center rounded-md border border-gold/30 bg-ink-panel font-serif text-3xl text-gold">
          {client.name.charAt(0)}
        </span>
        <div>
          <h1 className="font-serif text-4xl tracking-tight text-cream-text">
            {client.name}
          </h1>
          <p className="mt-1.5 text-sm text-cream-muted">
            {matters.length} {matters.length === 1 ? "matter" : "matters"} ·
            client since {formatLong(client.since)}
          </p>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-3 gap-8">
        <Panel className="h-fit p-6">
          <SectionLabel>Contact</SectionLabel>
          <dl className="mt-4 space-y-3.5">
            {contact.map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs text-cream-faint">{k}</dt>
                <dd className="mt-0.5 text-sm text-cream-text">{v}</dd>
              </div>
            ))}
          </dl>
        </Panel>

        <div className="col-span-2">
          <h2 className="font-serif text-2xl text-cream-text">Matters</h2>
          <Panel className="mt-4 divide-y divide-ink-line">
            {matters.map((m) => (
              <Link
                key={m.id}
                href={`/matters/${m.id}`}
                className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-ink-raised/50"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-cream-text">{m.name}</p>
                  <p className="mt-1 text-sm text-cream-faint">{m.ref}</p>
                </div>
                <Pill tone="neutral">{m.area}</Pill>
                <span className="w-32 text-right text-sm text-cream-muted">
                  {m.status}
                </span>
              </Link>
            ))}
          </Panel>
        </div>
      </div>
    </div>
  );
}
