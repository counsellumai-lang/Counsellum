import { cn } from "@/lib/cn";

// A thin divider. Defaults to a faint ink line; `gold` for emphasis rules.
export function Hairline({
  gold,
  className,
}: {
  gold?: boolean;
  className?: string;
}) {
  return (
    <hr
      className={cn(
        "border-0 border-t",
        gold ? "rule-gold" : "border-ink-line",
        className,
      )}
    />
  );
}
