import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Counsellum — Legal intelligence. Simplified.",
  description:
    "The calm operating layer for a modern law firm: AI drafting, matters, documents, live CPR deadlines and case law — built for solicitors in England & Wales.",
};

export default function Landing() {
  return (
    <div className="min-h-screen bg-ink">
      <Nav />
      <Hero />
      <TrustStrip />
      <Features />
      <Manifesto />
      <Workflow />
      <CallToAction />
      <Footer />
    </div>
  );
}

/* ─────────────────────────── Nav ─────────────────────────── */
function Nav() {
  return (
    <header className="sticky top-0 z-30 border-b border-ink-line bg-ink/80 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6 sm:px-10">
        <Link href="/" className="flex items-center gap-2.5">
          <Mark className="size-6 text-gold" />
          <span className="font-serif text-xl tracking-tight text-cream-text">
            Counsellum
          </span>
        </Link>
        <nav className="hidden items-center gap-9 md:flex">
          {[
            ["Platform", "#platform"],
            ["For your practice", "#workflow"],
            ["Trust", "#trust"],
          ].map(([label, href]) => (
            <a
              key={href}
              href={href}
              className="text-sm text-cream-muted transition-colors hover:text-cream-text"
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2 sm:gap-4">
          <Link
            href="/sign-in"
            className="hidden text-sm text-cream-muted transition-colors hover:text-cream-text sm:inline"
          >
            Sign in
          </Link>
          <Link
            href="/sign-up"
            className="inline-flex h-9 items-center rounded-xs bg-gold px-4 text-sm font-medium text-ink transition-colors hover:bg-gold-deep"
          >
            Start free trial
          </Link>
        </div>
      </div>
    </header>
  );
}

/* ─────────────────────────── Hero ─────────────────────────── */
function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* a single restrained column of warm light — not a glow */}
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(55% 70% at 80% 12%, rgba(198,164,92,0.10) 0%, transparent 62%)",
        }}
      />
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-16 px-6 py-20 sm:px-10 lg:grid-cols-[1.05fr_0.95fr] lg:py-28">
        <div>
          <span className="label-eyebrow text-gold/80">
            Legal intelligence. Simplified.
          </span>
          <h1 className="mt-6 font-serif text-5xl leading-[1.02] tracking-tight text-cream-text sm:text-6xl">
            Built for how legal work <span className="italic text-gold-soft">actually</span> happens.
          </h1>
          <p className="mt-7 max-w-lg text-lg leading-relaxed text-cream-muted">
            Counsellum brings drafting, matters, documents, deadlines and case
            law into one calm workspace — so you spend less time on
            administration and more on the law. Built for solicitors in England
            &amp; Wales.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              href="/sign-up"
              className="inline-flex h-12 items-center rounded-xs bg-gold px-7 text-sm font-medium text-ink transition-colors hover:bg-gold-deep"
            >
              Start your free trial
            </Link>
            <Link
              href="/sign-in"
              className="inline-flex h-12 items-center rounded-xs border border-cream-text/25 px-7 text-sm font-medium text-cream-text transition-colors hover:border-gold/60 hover:text-gold-soft"
            >
              Sign in
            </Link>
          </div>
          <p className="mt-4 text-xs text-cream-faint">
            No card required. No commitment — after your trial we shape a package
            around how you actually used it.
          </p>
        </div>

        <Specimen />
      </div>
    </section>
  );
}

// An illustrative product specimen — a letter on cream paper with a live CPR
// deadline chip. Mirrors the real document view; signals the craft, quietly.
function Specimen() {
  return (
    <div className="relative mx-auto w-full max-w-md">
      <article className="rounded-md bg-paper px-8 py-9 text-ink-text shadow-[0_24px_80px_rgba(0,0,0,0.5)] ring-1 ring-black/5">
        <header className="border-b border-ink-text/15 pb-4 text-center">
          <p className="font-serif text-lg tracking-tight">Aldridge &amp; Whitfield LLP</p>
          <p className="mt-1 font-mono text-[0.5625rem] uppercase tracking-[0.22em] text-ink-text/55">
            Solicitors
          </p>
        </header>
        <div className="mt-5 flex justify-between font-mono text-[0.625rem] text-ink-text/60">
          <span>Our ref: EMP-2026-014</span>
          <span>15 June 2026</span>
        </div>
        <p className="mt-4 text-[0.8125rem] font-semibold underline decoration-ink-text/30 underline-offset-4">
          Letter before action — Ellison v Brightwater Logistics Ltd
        </p>
        <div className="mt-3 space-y-2.5 text-[0.8125rem] leading-relaxed text-ink-text/85">
          <p>
            We act for Ms Ellison, who was employed by your company until the
            termination of her employment by reason of a purported redundancy.
          </p>
          <p className="text-ink-text/45">
            Unless we receive your proposals for resolution within 14 days of the
            date of this letter, we are instructed to issue proceedings…
          </p>
        </div>
        <p className="mt-5 text-[0.8125rem]">Yours faithfully,</p>
        <p className="mt-3 font-serif text-base">Aldridge &amp; Whitfield LLP</p>
      </article>

      {/* live-deadline chip, pinned */}
      <div className="absolute -bottom-5 -left-5 hidden rounded-md border border-ink-line bg-ink-panel px-4 py-3 shadow-xl sm:block">
        <div className="flex items-center gap-2">
          <span className="size-1.5 rounded-full bg-verified" />
          <span className="label-eyebrow text-verified">CPR verified</span>
        </div>
        <p className="mt-2 text-sm text-cream-text">Issue letter before action</p>
        <p className="mt-0.5 font-mono text-[0.625rem] text-gold/80">
          Pre-Action Protocol §6 · due 22 Jun
        </p>
      </div>
    </div>
  );
}

/* ─────────────────────── Trust strip ─────────────────────── */
function TrustStrip() {
  const items = [
    "Live CPR data — legislation.gov.uk",
    "Case law — National Archives",
    "England & Wales, CPR-aligned",
    "UK / EU-hosted, encrypted",
  ];
  return (
    <div className="border-y border-ink-line bg-ink-panel/40">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-center gap-x-10 gap-y-3 px-6 py-5 sm:px-10">
        {items.map((t) => (
          <span key={t} className="label-eyebrow text-cream-faint">
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────── Features ─────────────────────────── */
function Features() {
  const features = [
    {
      icon: IconDraft,
      title: "Drafting in the firm's voice",
      body: "Open a matter and the parties, dates and file reference are already there. Produce a letter before action, attendance note or Part 36 offer as a finished document — never a chat window.",
    },
    {
      icon: IconClock,
      title: "Never miss a date",
      body: "Enter one key date and Counsellum derives the dependent CPR deadlines — each shown with the rule that produced it. A live badge confirms the rules are current against legislation.gov.uk.",
    },
    {
      icon: IconMatter,
      title: "Every file, in order",
      body: "Matters, clients, notes, documents and a complete activity trail — one calm, searchable place. Drafts file themselves to the right matter, timestamped and attributed.",
    },
    {
      icon: IconScale,
      title: "The law, current",
      body: "Search live judgments from the National Archives' Find Case Law, and see at a glance whether the Civil Procedure Rules carry pending amendments. No stale PDFs.",
    },
  ];
  return (
    <section id="platform" className="mx-auto w-full max-w-6xl px-6 py-24 sm:px-10">
      <div className="max-w-2xl">
        <span className="label-eyebrow text-gold/80">The platform</span>
        <h2 className="mt-5 font-serif text-4xl leading-tight tracking-tight text-cream-text sm:text-5xl">
          One workspace, built around the matter.
        </h2>
        <p className="mt-5 text-lg leading-relaxed text-cream-muted">
          Not a CRM with an AI tab bolted on. Everything radiates from the
          matter — the way solicitors already think and work.
        </p>
      </div>

      {/* spec-sheet grid: hairline dividers, no heavy cards */}
      <div className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-md border border-ink-line bg-ink-line sm:grid-cols-2">
        {features.map((f) => {
          const Icon = f.icon;
          return (
            <div key={f.title} className="bg-ink-panel p-8">
              <Icon className="size-6 text-gold" />
              <h3 className="mt-5 font-serif text-2xl text-cream-text">
                {f.title}
              </h3>
              <p className="mt-3 leading-relaxed text-cream-muted">{f.body}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ─────────────────── Cream manifesto band ─────────────────── */
function Manifesto() {
  return (
    <section className="bg-cream">
      <div className="mx-auto w-full max-w-4xl px-6 py-24 text-center sm:px-10 lg:py-28">
        <span className="label-eyebrow text-ink-text/50">Why Counsellum</span>
        <p className="mx-auto mt-7 max-w-3xl font-serif text-3xl leading-[1.3] tracking-tight text-ink-text sm:text-[2.6rem]">
          Lawyers don&apos;t need another system to learn. They need their
          evenings back — and the quiet confidence that nothing has slipped.
        </p>
        <div className="mx-auto mt-9 h-px w-16 bg-[rgba(168,132,42,0.5)]" />
        <p className="mx-auto mt-9 max-w-xl text-base leading-relaxed text-ink-text/70">
          Counsellum is operational infrastructure for legal practice — recovering
          time and reducing risk, without replacing professional judgment and
          without forcing your firm to migrate off the tools it already uses.
        </p>
      </div>
    </section>
  );
}

/* ─────────────────────────── Workflow ─────────────────────────── */
function Workflow() {
  const steps = [
    {
      n: "01",
      title: "Open the matter",
      body: "Create a matter in under a minute. The client, parties and reference flow through everything that follows.",
    },
    {
      n: "02",
      title: "Draft and file",
      body: "Generate correspondence in your house style, then save it to the matter — auto-filed to the right folder and logged.",
    },
    {
      n: "03",
      title: "Stay ahead of every date",
      body: "Let Counsellum calculate the CPR deadlines, watch the accuracy badge, and keep the whole file audit-ready.",
    },
  ];
  return (
    <section id="workflow" className="mx-auto w-full max-w-6xl px-6 py-24 sm:px-10">
      <div className="max-w-2xl">
        <span className="label-eyebrow text-gold/80">For your practice</span>
        <h2 className="mt-5 font-serif text-4xl leading-tight tracking-tight text-cream-text sm:text-5xl">
          Calm from instruction to filing.
        </h2>
      </div>
      <div className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-md border border-ink-line bg-ink-line md:grid-cols-3">
        {steps.map((s) => (
          <div key={s.n} className="bg-ink-panel p-8">
            <span className="font-mono text-sm text-gold/70">{s.n}</span>
            <h3 className="mt-4 font-serif text-2xl text-cream-text">{s.title}</h3>
            <p className="mt-3 leading-relaxed text-cream-muted">{s.body}</p>
          </div>
        ))}
      </div>

      {/* practice areas, quietly */}
      <div id="trust" className="mt-20 border-t border-ink-line pt-7">
        <span className="label-eyebrow text-cream-faint">
          Configured for your practice
        </span>
        <div className="mt-5 flex flex-wrap items-center gap-x-12 gap-y-4">
          {["Employment", "Family", "Conveyancing", "Dispute Resolution"].map(
            (area) => (
              <span key={area} className="font-serif text-2xl text-cream-text/70">
                {area}
              </span>
            ),
          )}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────── Call to action ─────────────────────── */
function CallToAction() {
  return (
    <section className="mx-auto w-full max-w-6xl px-6 pb-28 sm:px-10">
      <div className="relative overflow-hidden rounded-lg border border-ink-line bg-ink-panel px-8 py-16 text-center sm:py-20">
        <div
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(50% 120% at 50% 0%, rgba(198,164,92,0.10) 0%, transparent 60%)",
          }}
        />
        <span className="label-eyebrow text-gold/80">A free 14-day trial</span>
        <h2 className="mx-auto mt-6 max-w-2xl font-serif text-4xl leading-tight tracking-tight text-cream-text sm:text-5xl">
          Built by a barrister, for high-street firms.
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-cream-muted">
          Try Counsellum on your real matters. No card, no commitment — and a
          package shaped around how you actually used it.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/sign-up"
            className="inline-flex h-12 items-center rounded-xs bg-gold px-7 text-sm font-medium text-ink transition-colors hover:bg-gold-deep"
          >
            Start your free trial
          </Link>
          <Link
            href="/sign-in"
            className="inline-flex h-12 items-center rounded-xs border border-cream-text/25 px-7 text-sm font-medium text-cream-text transition-colors hover:border-gold/60 hover:text-gold-soft"
          >
            Sign in
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── Footer ─────────────────────────── */
function Footer() {
  return (
    <footer className="border-t border-ink-line">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-10">
        <div>
          <div className="flex items-center gap-2.5">
            <Mark className="size-5 text-gold" />
            <span className="font-serif text-lg tracking-tight text-cream-text">
              Counsellum
            </span>
          </div>
          <p className="mt-2 font-serif text-sm italic text-gold-soft/80">
            Legal intelligence. Simplified.
          </p>
        </div>
        <div className="flex flex-col gap-2 text-xs text-cream-faint sm:items-end">
          <div className="flex gap-6">
            <a href="#platform" className="transition-colors hover:text-cream-muted">
              Platform
            </a>
            <a href="#trust" className="transition-colors hover:text-cream-muted">
              Trust
            </a>
            <Link href="/sign-in" className="transition-colors hover:text-cream-muted">
              Sign in
            </Link>
          </div>
          <span>© 2026 Tecnica Studios · Confidential · counsellum.legal</span>
        </div>
      </div>
    </footer>
  );
}

/* ─────────────────────────── Icons ─────────────────────────── */
function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden>
      <path d="M20.5 8.2A8 8 0 1 0 21 19.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M14 4v20" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeOpacity="0.45" />
    </svg>
  );
}

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function IconDraft({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...stroke} aria-hidden>
      <path d="M4 20h16" strokeOpacity="0.5" />
      <path d="M14.5 4.5l4 4L8 19l-4.5.5L4 15z" />
    </svg>
  );
}
function IconClock({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...stroke} aria-hidden>
      <circle cx="12" cy="13" r="7.5" />
      <path d="M12 9v4l2.5 2" />
      <path d="M9 2.5h6" strokeOpacity="0.6" />
    </svg>
  );
}
function IconMatter({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...stroke} aria-hidden>
      <path d="M3.5 6.5c0-1 .8-1.8 1.8-1.8h3.4l1.8 2h8.2c1 0 1.8.8 1.8 1.8v9.2c0 1-.8 1.8-1.8 1.8H5.3c-1 0-1.8-.8-1.8-1.8z" />
    </svg>
  );
}
function IconScale({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...stroke} aria-hidden>
      <path d="M12 4v16M7 20h10" />
      <path d="M5 7h14M12 5.5 5 7l-2.2 5a3 3 0 0 0 5.4 0z" />
      <path d="m19 7-2.2 5a3 3 0 0 0 5.4 0z" strokeOpacity="0.6" />
    </svg>
  );
}
