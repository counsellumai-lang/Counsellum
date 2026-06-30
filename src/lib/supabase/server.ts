import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { auth } from "@clerk/nextjs/server";

// Server-side Supabase clients. The service-role key is read here only and must
// never reach the browser ("server-only" enforces that at build time).

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

// Private Storage bucket for matter documents (created during provisioning).
export const DOCUMENTS_BUCKET = "documents";

// User-scoped client: forwards the Clerk session token to Supabase so that
// Row-Level Security applies (the caller only sees their firm's rows). Used once
// Clerk auth is switched on.
export function createUserSupabase(): SupabaseClient {
  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    async accessToken() {
      try {
        return (await auth()).getToken();
      } catch {
        // No Clerk context (e.g. demo mode) → anonymous request.
        return null;
      }
    },
  });
}

// Admin client (service role): bypasses RLS. For server-side admin/seeding and
// for demo-mode reads of the pilot firm before auth is enabled. NEVER import
// this into a client component.
export function createAdminSupabase(): SupabaseClient {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
