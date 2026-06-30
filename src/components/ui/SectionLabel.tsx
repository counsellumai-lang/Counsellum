import { cn } from "@/lib/cn";

// Uppercase, tracked eyebrow label used to title sections — the editorial cue.
export function SectionLabel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={cn("label-eyebrow text-gold/80", className)}>
      {children}
    </span>
  );
}
