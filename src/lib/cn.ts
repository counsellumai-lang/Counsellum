// Tiny class-name joiner. No clsx dependency — keeps the prototype lean.
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}
