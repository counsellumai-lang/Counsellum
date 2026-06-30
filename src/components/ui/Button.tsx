import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost";
type Size = "sm" | "md";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

const base =
  "inline-flex items-center justify-center gap-2 font-sans font-medium rounded-xs " +
  "transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 " +
  "focus-visible:ring-gold/60 disabled:opacity-45 disabled:pointer-events-none " +
  "cursor-pointer select-none";

const variants: Record<Variant, string> = {
  // Solid brass — the single emphatic action. Flat, no gradient, no glow.
  primary: "bg-gold text-ink hover:bg-gold-deep",
  // Outlined cream — the everyday action.
  secondary:
    "border border-cream-text/25 text-cream-text hover:border-gold/60 hover:text-gold-soft",
  // Quiet text action.
  ghost: "text-cream-muted hover:text-cream-text",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-[0.8125rem]",
  md: "h-10 px-5 text-sm",
};

export function Button({
  variant = "secondary",
  size = "md",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(base, variants[variant], sizes[size], className)}
      {...props}
    />
  );
}
