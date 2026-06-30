import { cn } from "@/lib/cn";
import type { CprStatus } from "@/lib/cpr";

// The CPR accuracy badge — the trust signal of the whole product. Driven by the
// live legislation.gov.uk check: green (up to date), amber (pending amendments),
// red (couldn't verify). Links to the official changes page; full detail on hover.

const toneCls: Record<CprStatus["state"], string> = {
  verified: "border-verified/40 bg-verified/10 text-verified",
  pending: "border-gold/45 bg-gold/10 text-gold-soft",
  unavailable: "border-urgent/45 bg-urgent/10 text-urgent",
};

const DEFAULT_STATUS: CprStatus = {
  state: "verified",
  label: "CPR verified · up to date",
  detail: "",
  href: "https://www.legislation.gov.uk/changes/affected/uksi/1998/3132",
};

export function AccuracyBadge({
  status = DEFAULT_STATUS,
  className,
}: {
  status?: CprStatus;
  className?: string;
}) {
  return (
    <a
      href={status.href}
      target="_blank"
      rel="noreferrer"
      title={status.detail || undefined}
      className={cn(
        "inline-flex items-center gap-2 rounded-xs border px-2.5 py-1 transition-opacity hover:opacity-80",
        toneCls[status.state],
        className,
      )}
    >
      <Mark state={status.state} className="size-3.5" />
      <span className="label-eyebrow leading-none">{status.label}</span>
    </a>
  );
}

function Mark({
  state,
  className,
}: {
  state: CprStatus["state"];
  className?: string;
}) {
  const common = {
    viewBox: "0 0 16 16",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.75",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true,
  };
  if (state === "verified") {
    return (
      <svg {...common}>
        <circle cx="8" cy="8" r="6.25" strokeOpacity="0.5" />
        <path d="M5.5 8.2 7.2 9.9 10.6 6" />
      </svg>
    );
  }
  // pending / unavailable → exclamation
  return (
    <svg {...common}>
      <circle cx="8" cy="8" r="6.25" strokeOpacity="0.5" />
      <path d="M8 4.75v3.75" />
      <path d="M8 11.1h.01" />
    </svg>
  );
}
