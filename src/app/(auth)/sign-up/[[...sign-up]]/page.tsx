import { SignUp } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import { CLERK_ENABLED } from "@/lib/config";

export default function SignUpPage() {
  if (!CLERK_ENABLED) redirect("/dashboard");
  return <SignUp />;
}
