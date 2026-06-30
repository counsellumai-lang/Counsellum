import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse, type NextRequest, type NextFetchEvent } from "next/server";
import { CLERK_ENABLED } from "@/lib/config";

// Keyless-safe: with Clerk keys present, clerkMiddleware establishes the auth
// context the app reads via auth(). With no keys (demo mode), pass everything
// through untouched so the app still runs.
const clerkHandler = CLERK_ENABLED ? clerkMiddleware() : null;

export default function middleware(req: NextRequest, ev: NextFetchEvent) {
  if (clerkHandler) return clerkHandler(req, ev);
  return NextResponse.next();
}

export const config = {
  matcher: [
    // All routes except Next internals and static assets…
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|png|gif|svg|ico|webp|avif|woff2?|ttf|otf|eot|map)$).*)",
    // …and always run on API routes.
    "/(api|trpc)(.*)",
  ],
};
