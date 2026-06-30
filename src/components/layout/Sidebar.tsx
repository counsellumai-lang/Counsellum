"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { isLiveDraftingEnabled } from "@/lib/draftingLive";

type NavItem = {
  href: string;
  label: string;
  icon: (props: { className?: string }) => React.ReactElement;
  liveOnly?: boolean;
};

type NavSection = {
  label: string;
  items: NavItem[];
};

const sections: NavSection[] = [
  {
    label: "Workspace",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: IconDashboard },
      { href: "/matters", label: "Matters", icon: IconMatters },
      { href: "/clients", label: "Clients", icon: IconClients },
      { href: "/documents", label: "Documents", icon: IconDocuments },
      { href: "/drafts", label: "Drafts", icon: IconDrafts, liveOnly: true },
    ],
  },
  {
    label: "Tools",
    items: [
      { href: "/analyze", label: "Document AI", icon: IconAnalyze, liveOnly: true },
      { href: "/deadlines", label: "Deadlines", icon: IconDeadlines },
      { href: "/limitation", label: "Limitation", icon: IconHourglass },
      { href: "/caselaw", label: "Case law", icon: IconCaseLaw },
      { href: "/cpr", label: "CPR reference", icon: IconRules },
    ],
  },
  {
    label: "Account",
    items: [{ href: "/settings", label: "Settings", icon: IconSettings }],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const live = isLiveDraftingEnabled();

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-ink-line bg-ink-panel">
      {/* Wordmark */}
      <div className="flex h-20 items-center gap-3 border-b border-ink-line px-6">
        <Mark className="size-7 text-gold" />
        <span className="font-serif text-2xl leading-none tracking-tight text-cream-text">
          Counsellum
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-6">
        {sections.map((section, i) => (
          <div key={section.label} className={cn(i > 0 && "mt-7")}>
            <div className="px-3 pb-3">
              <span className="label-eyebrow text-cream-faint">
                {section.label}
              </span>
            </div>
            <ul className="space-y-0.5">
              {section.items
                .filter((item) => !item.liveOnly || live)
                .map((item) => {
                const active =
                  pathname === item.href ||
                  pathname.startsWith(item.href + "/");
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "group flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm transition-colors",
                        active
                          ? "bg-ink-raised text-cream-text"
                          : "text-cream-muted hover:bg-ink-raised/60 hover:text-cream-text",
                      )}
                    >
                      <Icon
                        className={cn(
                          "size-[18px] transition-colors",
                          active
                            ? "text-gold"
                            : "text-cream-faint group-hover:text-cream-muted",
                        )}
                      />
                      <span className="font-medium">{item.label}</span>
                      {active && (
                        <span
                          className="ml-auto h-4 w-px bg-gold/70"
                          aria-hidden
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Firm footer */}
      <div className="border-t border-ink-line px-6 py-5">
        <p className="font-serif text-base text-cream-text">
          Aldridge &amp; Whitfield LLP
        </p>
        <p className="mt-0.5 text-xs text-cream-faint">
          A. Whitfield · Solicitor
        </p>
        <span className="mt-3 inline-block label-eyebrow text-gold/60">
          Prototype build
        </span>
      </div>
    </aside>
  );
}

/* — Bespoke thin-stroke icons (no icon library) — */

function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden>
      <path
        d="M20.5 8.2A8 8 0 1 0 21 19.4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M14 4v20"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeOpacity="0.45"
      />
    </svg>
  );
}

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function IconDashboard({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...stroke} aria-hidden>
      <rect x="3.5" y="3.5" width="7" height="9" rx="1" />
      <rect x="3.5" y="15.5" width="7" height="5" rx="1" />
      <rect x="13.5" y="3.5" width="7" height="5" rx="1" />
      <rect x="13.5" y="11.5" width="7" height="9" rx="1" />
    </svg>
  );
}

function IconMatters({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...stroke} aria-hidden>
      <path d="M5 3.5h9l5 5v12a0 0 0 0 1 0 0H5a0 0 0 0 1 0 0z" />
      <path d="M14 3.5v5h5" />
      <path d="M8 13h8M8 16.5h5" strokeOpacity="0.6" />
    </svg>
  );
}

function IconClients({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...stroke} aria-hidden>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 19.5c0-3 2.5-5 5.5-5s5.5 2 5.5 5" />
      <path d="M16 5.4a3 3 0 0 1 0 5.2M17.5 19.5c0-2.4-1-4-2.6-4.6" strokeOpacity="0.6" />
    </svg>
  );
}

function IconDocuments({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...stroke} aria-hidden>
      <path d="M3.5 6.5c0-1 .8-1.8 1.8-1.8h3.4l1.8 2h8.2c1 0 1.8.8 1.8 1.8v9.2c0 1-.8 1.8-1.8 1.8H5.3c-1 0-1.8-.8-1.8-1.8z" />
    </svg>
  );
}

function IconDeadlines({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...stroke} aria-hidden>
      <circle cx="12" cy="13" r="7.5" />
      <path d="M12 9v4l2.5 2" />
      <path d="M9 2.5h6" strokeOpacity="0.6" />
    </svg>
  );
}

function IconCaseLaw({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...stroke} aria-hidden>
      <path d="M12 6.5C10.5 5 8 4.6 5 5v12c3-.4 5.5 0 7 1.5 1.5-1.5 4-1.9 7-1.5V5c-3-.4-5.5 0-7 1.5z" />
      <path d="M12 6.5v12" strokeOpacity="0.6" />
    </svg>
  );
}

function IconSettings({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...stroke} aria-hidden>
      <path d="M4 7h10M18 7h2" />
      <circle cx="16" cy="7" r="2" />
      <path d="M4 17h2M10 17h10" />
      <circle cx="8" cy="17" r="2" />
    </svg>
  );
}

function IconRules({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...stroke} aria-hidden>
      <rect x="5" y="3.5" width="14" height="17" rx="1.5" />
      <path d="M8.5 8h7M8.5 12h7M8.5 16h4" strokeOpacity="0.6" />
    </svg>
  );
}

function IconHourglass({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...stroke} aria-hidden>
      <path d="M7 3.5h10M7 20.5h10" />
      <path d="M7.5 3.5c0 5 4.5 5.5 4.5 8.5s-4.5 3.5-4.5 8.5" />
      <path d="M16.5 3.5c0 5-4.5 5.5-4.5 8.5s4.5 3.5 4.5 8.5" />
    </svg>
  );
}

function IconDrafts({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...stroke} aria-hidden>
      <path d="M6 3.5h7l5 5V20a.5.5 0 0 1-.5.5h-11A.5.5 0 0 1 6 20z" />
      <path d="M13 3.5v5h5" strokeOpacity="0.55" />
      <path d="m9.4 14.6 2.6-2.6 1.6 1.6-2.6 2.6-1.8.2z" />
    </svg>
  );
}

function IconAnalyze({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...stroke} aria-hidden>
      <path d="M5 3.5h8l5 5V20.5H5z" />
      <path d="M13 3.5v5h5" strokeOpacity="0.55" />
      <circle cx="10.5" cy="13.5" r="2.6" />
      <path d="m12.7 15.7 2.3 2.3" />
    </svg>
  );
}
