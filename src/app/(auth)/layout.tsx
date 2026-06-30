// Centered, branded frame for the Clerk sign-in / sign-up pages.
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 py-16">
      <div className="flex items-center gap-3">
        <svg viewBox="0 0 28 28" fill="none" className="size-7 text-gold" aria-hidden>
          <path d="M20.5 8.2A8 8 0 1 0 21 19.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M14 4v20" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeOpacity="0.45" />
        </svg>
        <span className="font-serif text-3xl leading-none tracking-tight text-cream-text">
          Counsellum
        </span>
      </div>
      {children}
      <p className="font-serif text-sm italic text-gold-soft/80">
        Legal intelligence. Simplified.
      </p>
    </div>
  );
}
