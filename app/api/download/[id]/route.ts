import { NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";

// GET /api/download/<resource id>
// Permission check uses the logged-in user's client (RLS decides if they may see the row).
// The signed URL itself is created with the service-role key, which never leaves the server.
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL("/login", request.url));

  const { data: resource } = await supabase
    .from("resources")
    .select("id, file_path, status, uploader_id")
    .eq("id", id)
    .maybeSingle();
  if (!resource) return new NextResponse("Not found", { status: 404 });

  const admin = createAdminClient();
  const approved = resource.status === "approved";
  // Approved files are always sent as a download (never rendered in the browser).
  // Pending files stay inline so moderators can preview them before deciding.
  const { data: signed, error } = await admin.storage
    .from("resources")
    .createSignedUrl(resource.file_path, 60, approved ? { download: true } : undefined);
  if (error || !signed) return new NextResponse("Could not create link", { status: 500 });

  // Only count real downloads of approved files (not staff previews of pending ones)
  if (approved) {
    await admin.rpc("increment_download", { rid: resource.id });
    await admin.from("download_events").insert({ resource_id: resource.id, user_id: user.id });
  }
  return NextResponse.redirect(signed.signedUrl);
}
