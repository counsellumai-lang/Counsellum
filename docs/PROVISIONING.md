# Counsellum — provisioning the live stack

This is the one-time setup to turn Counsellum from a demo into a working
multi-tenant product that real firms can log into. Everything here is on a
**free tier** at pilot scale; the only usage cost is the Claude API (~£0.003 per
draft). Do the steps in order — they take ~30–45 minutes.

You can do this in parallel while the app integration is being built. When all
the keys are in `.env.local`, the app switches from demo mode to live.

---

## 1. Supabase — database + file storage (free tier)

1. Create an account at supabase.com and a **new project**. Pick an **EU (London/Frankfurt)** region (UK/EU data residency for client data). Save the database password.
2. In the project, open **SQL Editor → New query**, paste the contents of `supabase/migrations/0001_init.sql`, and **Run**. This creates the schema, the multi-tenant Row-Level Security policies, and the onboarding helpers.
3. (Optional, founder demo data) Run `supabase/migrations/0002_seed_pilot.sql` the same way — it creates a "pilot" firm pre-loaded with the Ellison demo matter so you can rehearse. Real firms start empty and create their own data.
4. **Storage → New bucket** → name it `documents`, set it **Private**. (Used for uploaded matter documents.)
5. **Project Settings → API** → copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` `public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` `secret` key → `SUPABASE_SERVICE_ROLE_KEY` (server-only)

## 2. Clerk — authentication (free to 10k monthly active users)

1. Create an account at clerk.com and a **new application**. Enable **Email** (and Google if you like). 
2. (For multi-seat firms) **Organizations → Enable Organizations** — each law firm = one Clerk organization with seats.
3. Open Clerk's **Connect with Supabase** page (Configure → Integrations → Supabase) and click **Activate**. Copy the **Clerk domain** it shows (looks like `https://your-app.clerk.accounts.dev`). The integration automatically adds the `role: authenticated` claim Supabase needs — no custom JWT template required.
4. **API keys** → copy:
   - `Publishable key` → `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - `Secret key` → `CLERK_SECRET_KEY`

## 3. Supabase ← Clerk (connect them)

1. Back in Supabase: **Authentication → Sign In / Up → Third Party Auth → Add provider → Clerk**.
2. Paste the **Clerk domain** from step 2.3. Save.

Now Supabase trusts Clerk-issued tokens, and the RLS policies isolate each
firm's data using the Clerk user id (`sub`) in the token.

## 4. Anthropic — live AI drafting

1. console.anthropic.com → **API keys** → create a key → `ANTHROPIC_API_KEY`.
2. Set `NEXT_PUBLIC_LIVE_DRAFTING=1` to turn the live drafting UI on.

## 5. Fill `.env.local` and run

1. Copy `.env.example` → `.env.local` (project root) and paste in every value above.
2. Restart: `npm run dev`.
3. Visit the app → you'll be asked to sign in (Clerk). On first sign-in the app
   creates your firm automatically.

### Founder demo login (optional)
If you ran the pilot seed (1.3) and want your own login to see the Ellison demo
data instead of an empty firm: sign in once, copy your Clerk **user id**
(`user_...`, from the Clerk dashboard → Users), then in the Supabase SQL editor
run the linking snippet printed at the bottom of `0002_seed_pilot.sql`.

---

## What costs money
| Service | Pilot cost |
|---|---|
| Supabase | Free tier (up to 500MB DB + 1GB storage) |
| Clerk | Free to 10,000 monthly active users |
| Vercel (hosting) | Free Hobby tier for the pilot |
| Anthropic API | ~£0.003 per draft — pay-as-you-go |
| Stripe / Resend | Not needed for a free pilot — deferred |

## Security & compliance note
Once real client data is stored, Counsellum is a **data processor** for each
firm under UK GDPR, and firms have SRA obligations. Before onboarding paying
firms: keep the Supabase region in the EU/UK, never expose the `service_role`
key, rely on RLS for isolation (built in), and have the barrister-founder
prepare a short **data-processing agreement / privacy policy**. This is on the
roadmap, not blocking a friendly pilot, but must be in place before wider rollout.
