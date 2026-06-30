import { NextResponse } from "next/server";
import {
  createUserSupabase,
  createAdminSupabase,
  DOCUMENTS_BUCKET,
} from "@/lib/supabase/server";

export const runtime = "nodejs";

// Download a matter document. RLS on the documents table means the caller can
// only resolve a storage path for their own firm's document; we then mint a
// short-lived signed URL (service role) and redirect to it.
export async function GET(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  // ?inline → view in the browser (no forced download)
  const inline = new URL(req.url).searchParams.has("inline");
  const sb = createUserSupabase();
  const { data: doc } = await sb
    .from("documents")
    .select("storage_path,name")
    .eq("id", id)
    .maybeSingle();
  if (!doc?.storage_path) {
    return new NextResponse("Not found", { status: 404 });
  }

  const admin = createAdminSupabase();
  const { data, error } = await admin.storage
    .from(DOCUMENTS_BUCKET)
    .createSignedUrl(doc.storage_path, 60, inline ? {} : { download: doc.name });
  if (error || !data?.signedUrl) {
    return new NextResponse("Unavailable", { status: 404 });
  }
  return NextResponse.redirect(data.signedUrl);
}
