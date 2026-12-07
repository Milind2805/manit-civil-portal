"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, createAdminClient } from "@/lib/supabase/server";

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function reportResource(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const resourceId = String(formData.get("resource_id") ?? "");
  const reason = String(formData.get("reason") ?? "").trim().slice(0, 500);
  if (!resourceId) return;

  // RLS: reporter_id must equal auth.uid()
  await supabase.from("reports").insert({ resource_id: resourceId, reporter_id: user.id, reason });
  revalidatePath("/admin");
}

export async function reviewResource(formData: FormData) {
  const supabase = await createClient();
  const { data: isStaff } = await supabase.rpc("is_staff");
  if (!isStaff) return;

  const id = String(formData.get("id") ?? "");
  const decision = String(formData.get("decision") ?? "");
  if (!id || (decision !== "approved" && decision !== "rejected")) return;

  // RLS ("staff review resources") + column grant (status only) enforce this again at the DB.
  await supabase.from("resources").update({ status: decision }).eq("id", id);
  revalidatePath("/admin");
  revalidatePath("/");
}

// Admin-only: reject an upload, delete its file, and block the uploader from signing in.
// (Moderators can still just reject; only admins can block people.)
export async function rejectAndBlock(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { data: me } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (me?.role !== "admin") return;

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const admin = createAdminClient();
  const { data: resource } = await admin
    .from("resources")
    .select("id, file_path, uploader_id")
    .eq("id", id)
    .maybeSingle();
  if (!resource) return;

  // Never block staff accounts (including yourself)
  const { data: uploader } = await admin
    .from("profiles")
    .select("role")
    .eq("id", resource.uploader_id)
    .maybeSingle();
  const uploaderIsStaff = uploader?.role === "admin" || uploader?.role === "moderator";

  await admin.from("resources").update({ status: "rejected" }).eq("id", id);
  await admin.storage.from("resources").remove([resource.file_path]);
  if (!uploaderIsStaff) {
    await admin.auth.admin.updateUserById(resource.uploader_id, { ban_duration: "876000h" });
  }

  revalidatePath("/admin");
  revalidatePath("/");
}
