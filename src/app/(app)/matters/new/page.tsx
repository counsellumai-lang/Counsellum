import Link from "next/link";
import { Panel } from "@/components/ui";
import { createMatterAction } from "@/data/actions";
import { getClients } from "@/data/db";

const fieldCls =
  "h-10 w-full rounded-sm border border-ink-line bg-ink px-3 text-sm text-cream-text placeholder:text-cream-faint focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold/60";
const labelCls = "label-eyebrow text-cream-faint";
const AREAS = ["Employment", "Family", "Conveyancing", "Dispute Resolution"];
const STATUSES = ["Active", "Awaiting Response", "On Hold", "Closed"];

export default async function NewMatterPage() {
  const clients = await getClients();

  return (
    <div className="mx-auto max-w-2xl px-10 py-12">
      <Link
        href="/matters"
        className="text-sm text-cream-faint transition-colors hover:text-cream-muted"
      >
        ← Matters
      </Link>
      <h1 className="mt-5 font-serif text-4xl tracking-tight text-cream-text">
        New matter
      </h1>

      {clients.length === 0 ? (
        <Panel className="mt-8 p-7 text-sm text-cream-muted">
          A matter belongs to a client.{" "}
          <Link href="/clients/new" className="text-gold-soft underline">
            Add a client first
          </Link>
          , then come back.
        </Panel>
      ) : (
        <Panel className="mt-8 p-7">
          <form action={createMatterAction} className="space-y-5">
            <div>
              <label className={labelCls}>Matter name</label>
              <input
                name="name"
                required
                placeholder="e.g. Ellison v Brightwater Logistics Ltd"
                className={`mt-2 ${fieldCls}`}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Client</label>
                <select name="clientId" required className={`mt-2 ${fieldCls}`}>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>Practice area</label>
                <select name="area" defaultValue="Employment" className={`mt-2 ${fieldCls}`}>
                  {AREAS.map((a) => (
                    <option key={a}>{a}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Status</label>
                <select name="status" defaultValue="Active" className={`mt-2 ${fieldCls}`}>
                  {STATUSES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>Opened</label>
                <input name="openedDate" type="date" className={`mt-2 ${fieldCls}`} />
              </div>
            </div>
            <div>
              <label className={labelCls}>Other party</label>
              <input
                name="party"
                placeholder="e.g. Brightwater Logistics Ltd"
                className={`mt-2 ${fieldCls}`}
              />
            </div>
            <div>
              <label className={labelCls}>File reference (optional — auto-generated if blank)</label>
              <input name="ref" placeholder="EMP-2026-014" className={`mt-2 ${fieldCls}`} />
            </div>
            <div>
              <label className={labelCls}>Summary</label>
              <textarea
                name="summary"
                rows={3}
                placeholder="A short description of the matter."
                className="mt-2 w-full resize-none rounded-sm border border-ink-line bg-ink px-3 py-2 text-sm leading-relaxed text-cream-text placeholder:text-cream-faint focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold/60"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                className="inline-flex h-10 items-center rounded-xs bg-gold px-5 text-sm font-medium text-ink transition-colors hover:bg-gold-deep"
              >
                Create matter
              </button>
              <Link
                href="/matters"
                className="inline-flex h-10 items-center rounded-xs border border-cream-text/25 px-5 text-sm text-cream-text transition-colors hover:border-gold/60"
              >
                Cancel
              </Link>
            </div>
          </form>
        </Panel>
      )}
    </div>
  );
}
