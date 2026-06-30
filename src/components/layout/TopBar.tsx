import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { getFlagshipMatter } from "@/data/db";
import { DEMO_TODAY } from "@/lib/format";
import { CLERK_ENABLED } from "@/lib/config";

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

export async function TopBar() {
  const flagship = await getFlagshipMatter();

  return (
    <header className="flex h-20 shrink-0 items-center gap-6 border-b border-ink-line bg-ink/80 px-8 backdrop-blur">
      {/* Search across matters, clients and documents */}
      <form
        action="/search"
        method="get"
        className="flex h-10 w-full max-w-md items-center gap-3 rounded-sm border border-ink-line bg-ink-panel px-3.5 text-cream-muted focus-within:border-gold/50"
      >
        <SearchIcon className="size-4 text-cream-faint" />
        <input
          type="search"
          name="q"
          placeholder="Search matters, clients, documents…"
          className="w-full bg-transparent text-sm text-cream-text placeholder:text-cream-faint focus:outline-none"
        />
        <kbd className="hidden rounded-xs border border-ink-line px-1.5 py-0.5 text-[0.625rem] text-cream-faint sm:block">
          /
        </kbd>
      </form>

      <div className="ml-auto flex items-center gap-6">
        <span className="hidden text-sm text-cream-muted lg:block">
          {dateFmt.format(DEMO_TODAY)}
        </span>
        {flagship && (
          <>
            <span className="hidden h-6 w-px bg-ink-line lg:block" aria-hidden />
            <Link
              href={`/matters/${flagship.id}?tab=drafting`}
              className="inline-flex h-9 items-center gap-2 rounded-xs bg-gold px-4 text-sm font-medium text-ink transition-colors hover:bg-gold-deep"
            >
              <DraftIcon className="size-4" />
              Quick draft
            </Link>
          </>
        )}
        {CLERK_ENABLED && (
          <>
            <span className="hidden h-6 w-px bg-ink-line lg:block" aria-hidden />
            <UserButton />
          </>
        )}
      </div>
    </header>
  );
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      className={className}
      aria-hidden
    >
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function DraftIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M4 20h16" strokeOpacity="0.55" />
      <path d="M14.5 4.5l4 4L8 19l-4.5.5L4 15z" />
    </svg>
  );
}
