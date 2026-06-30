import Link from "next/link";
import { Panel } from "@/components/ui";
import { createClientAction } from "@/data/actions";

const fieldCls =
  "h-10 w-full rounded-sm border border-ink-line bg-ink px-3 text-sm text-cream-text placeholder:text-cream-faint focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold/60";
const labelCls = "label-eyebrow text-cream-faint";

export default function NewClientPage() {
  return (
    <div className="mx-auto max-w-2xl px-10 py-12">
      <Link
        href="/clients"
        className="text-sm text-cream-faint transition-colors hover:text-cream-muted"
      >
        ← Clients
      </Link>
      <h1 className="mt-5 font-serif text-4xl tracking-tight text-cream-text">
        New client
      </h1>

      <Panel className="mt-8 p-7">
        <form action={createClientAction} className="space-y-5">
          <div>
            <label className={labelCls}>Name</label>
            <input name="name" required placeholder="e.g. Margaret Ellison" className={`mt-2 ${fieldCls}`} />
          </div>
          <div>
            <label className={labelCls}>Type</label>
            <select name="type" defaultValue="Individual" className={`mt-2 ${fieldCls}`}>
              <option>Individual</option>
              <option>Company</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Email</label>
              <input name="email" type="email" placeholder="name@example.co.uk" className={`mt-2 ${fieldCls}`} />
            </div>
            <div>
              <label className={labelCls}>Phone</label>
              <input name="phone" placeholder="07700 900000" className={`mt-2 ${fieldCls}`} />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="inline-flex h-10 items-center rounded-xs bg-gold px-5 text-sm font-medium text-ink transition-colors hover:bg-gold-deep"
            >
              Create client
            </button>
            <Link
              href="/clients"
              className="inline-flex h-10 items-center rounded-xs border border-cream-text/25 px-5 text-sm text-cream-text transition-colors hover:border-gold/60"
            >
              Cancel
            </Link>
          </div>
        </form>
      </Panel>
    </div>
  );
}
