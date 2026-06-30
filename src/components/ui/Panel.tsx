import { cn } from "@/lib/cn";

type PanelProps = React.HTMLAttributes<HTMLDivElement> & {
  /** Slightly lifted surface for nested content. */
  raised?: boolean;
};

// The workhorse surface: a panel bordered by a hairline, no heavy shadow.
export function Panel({ raised, className, children, ...props }: PanelProps) {
  return (
    <div
      className={cn(
        "rounded-md border border-ink-line",
        raised ? "bg-ink-raised" : "bg-ink-panel",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
