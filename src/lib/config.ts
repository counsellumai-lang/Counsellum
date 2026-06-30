// Feature flags derived from env presence. Let the app run as the deterministic
// demo until the real services are configured, then light up automatically.

// Clerk auth is on once a publishable key is present.
export const CLERK_ENABLED = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

// Supabase persistence is on once the URL + anon key are present.
export const SUPABASE_ENABLED =
  !!process.env.NEXT_PUBLIC_SUPABASE_URL &&
  !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Live Claude drafting (see src/lib/draftingLive.ts) — opt-in flag.
export const LIVE_DRAFTING_ENABLED =
  process.env.NEXT_PUBLIC_LIVE_DRAFTING === "1";
