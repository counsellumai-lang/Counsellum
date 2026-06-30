import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { CLERK_ENABLED } from "@/lib/config";
import { ensureFirm } from "@/data/db";

// The application shell — sidebar + top bar + scrolling content frame.
// Desktop only (the walkthrough is on a laptop); a minimum width keeps the
// layout honest rather than reflowing into a half-baked mobile view.
export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Gate the workspace behind sign-in once Clerk is configured. In demo mode
  // (no keys) the app is open, exactly as before.
  if (CLERK_ENABLED) {
    const { userId } = await auth();
    if (!userId) redirect("/sign-in");
    // Make sure the signed-in user has a firm (created on first sign-in).
    await ensureFirm();
  }

  return (
    <div className="flex h-screen min-w-[1024px] overflow-hidden">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
