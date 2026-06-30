import type { Metadata } from "next";
import { Cormorant_Garamond, Inter, IBM_Plex_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { CLERK_ENABLED } from "@/lib/config";
import { clerkAppearance } from "@/lib/clerkAppearance";
import "./globals.css";

// Refined serif for display headings and the wordmark — the editorial voice.
const serif = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

// Quiet neutral sans for body and UI.
const sans = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

// Mono for precise, legal-document metadata and tags.
const mono = IBM_Plex_Mono({
  variable: "--font-plex",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Counsellum — Legal Intelligence",
  description: "Legal intelligence. Simplified.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const shell = (
    <html
      lang="en-GB"
      className={`${serif.variable} ${sans.variable} ${mono.variable} h-full antialiased`}
    >
      {/* suppressHydrationWarning: some browser extensions inject attributes
          (e.g. cz-shortcut-listen) onto <body> before React hydrates. */}
      <body
        suppressHydrationWarning
        className="min-h-full bg-ink text-cream font-sans"
      >
        {children}
      </body>
    </html>
  );

  // Wrap in Clerk only once keys are configured; otherwise run as the demo.
  return CLERK_ENABLED ? (
    <ClerkProvider appearance={clerkAppearance} afterSignOutUrl="/sign-in">
      {shell}
    </ClerkProvider>
  ) : (
    shell
  );
}
