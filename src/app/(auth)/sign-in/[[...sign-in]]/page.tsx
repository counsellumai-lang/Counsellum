import { SignIn } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import { CLERK_ENABLED } from "@/lib/config";

export default function SignInPage() {
  // In demo mode (no Clerk keys) there is no auth — bounce to the workspace.
  if (!CLERK_ENABLED) redirect("/dashboard");
  return <SignIn />;
}
