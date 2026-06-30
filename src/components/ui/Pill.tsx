import { cn } from "@/lib/cn";

type Tone = "neutral" | "gold" | "verified" | "urgent";

const tones: Record<Tone, string> = {
  neutral: "border-cream-text/20 text-cream-muted",
  gold: "border-gold/40 text-gold-soft",
  verified: "border-verified/45 text-verified",
  urgent: "border-urgent/45 text-urgent",
};

// A discreet status pill — small caps, hairline border, no fill.
export function Pill({
  tone = "neutral",
  children,
  className,
}: {
  tone?: Tone;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-xs border px-2 py-0.5",
        "label-eyebrow leading-none",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
